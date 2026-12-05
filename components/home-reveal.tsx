"use client";

import { useEffect, useRef, useState } from "react";
import { List, X } from "lucide-react";
import { buildTime } from "@/lib/order";
import { parts, pickingOrder, type PartId } from "./max-inside/parts";
import type { createScene } from "./max-inside/scene";
import s from "./home-reveal.module.css";

type Scene = Awaited<ReturnType<typeof createScene>>;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const art = "/assets/max-reveal/";

export function HomeReveal() {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const hitMap = useRef<ImageData | null>(null);
  const start = useRef<{x:number;y:number;moved:boolean}|null>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [live, setLive] = useState(false);
  const [introHidden, setIntroHidden] = useState(false);
  const [part, setPart] = useState<PartId|null>(null);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const node=track.current!, el=canvas.current!, pin=node.querySelector<HTMLElement>('[data-pin]')!;
    const controller = new AbortController();
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    let loading=false, frame=0, wasOpen=false;
    async function load(){
      if(loading) return; loading=true;
      const img=new Image(); img.src=art+"parts.png";
      void img.decode().then(()=>{
        if(controller.signal.aborted) return;
        const c=document.createElement("canvas"); c.width=img.width;c.height=img.height;
        const ctx=c.getContext("2d"); if(ctx){ctx.drawImage(img,0,0);hitMap.current=ctx.getImageData(0,0,c.width,c.height);}
      }).catch(()=>{});
      try {
        const {createScene}=await import("./max-inside/scene");
        if(controller.signal.aborted)return;
        const view=await createScene(el,controller.signal);
        if(controller.signal.aborted){view.dispose();return;}
        scene.current=view;setReady(true);
      }catch{/* The rendered assembly and its part map remain interactive. */}
    }
    function update(){
      frame=0;
      const range=Math.max(1,node.offsetHeight-pin.offsetHeight);
      const distance=clamp(-node.getBoundingClientRect().top/range);
      const raw=clamp((distance-.035)/.65);
      const p=reduce.matches?(raw>=.5?1:0):raw*raw*(3-2*raw);
      node.style.setProperty("--slide",(-114*p)+"%");
      node.style.setProperty("--lift",(-3*Math.sin(Math.PI*p))+"%");
      node.style.setProperty("--intro",String(1-clamp(p/.30)));
      node.style.setProperty("--caption",String(clamp((p-.46)/.45)));
      const fully=p>=.999;
      setOpen(fully);setIntroHidden(p>.32);
      if(raw>.03) void load();
      if(wasOpen&&!fully){setLive(false);setPart(null);setMenu(false);scene.current?.resetOverview();}
      wasOpen=fully;
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(update);}
    const contextLost=()=>{setReady(false);setLive(false)};
    // The home sequence uses the wheel for document scrolling, including over the model.
    const wheel=(ev:WheelEvent)=>ev.stopImmediatePropagation();
    el.addEventListener("wheel",wheel,{capture:true,passive:true});
    el.addEventListener("webglcontextlost",contextLost);
    window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);
    reduce.addEventListener("change",schedule);update();
    return ()=>{controller.abort();cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",schedule);reduce.removeEventListener("change",schedule);
      el.removeEventListener("webglcontextlost",contextLost);el.removeEventListener("wheel",wheel,true);
      scene.current?.dispose();scene.current=null;};
  },[]);

  function pick(x:number,y:number){
    if(live)return scene.current?.hit(x,y)??null;
    const m=hitMap.current;if(!m||x<0||x>=1||y<0||y>=1)return null;
    const i=(Math.floor(y*m.height)*m.width+Math.floor(x*m.width))*4;
    return m.data[i+3]>127?pickingOrder[Math.round(m.data[i]/20)-1]??null:null;
  }
  return <section ref={track} className={s.track} id="workstations" aria-label="Explore Forge Box Max Dual">
    <div className={s.anchor} id="inside-max" aria-hidden="true"/>
    <div className={s.pin} data-pin>
      <div className={s.layout}>
        <div className={s.copy}>
          <div className={s.intro} inert={introHidden}>
            <h1>Private AI for your team.</h1>
            <p>Run models and work with your company’s documents on one computer, in your office.</p>
            <div className={s.actions}><a href="#inside-max">Look inside</a><a href="/order/">Order</a></div>
            <small>{buildTime}</small>
          </div>
          <div className={s.caption} inert={!open}>
            {part ? <div className={s.detail} aria-live="polite">
              <button aria-label="Close part details" onClick={()=>setPart(null)}><X size={18}/></button>
              <small>{parts[part].name}</small><h2>{parts[part].value}</h2><p>{parts[part].detail}</p>
            </div> : <h2>Two GPUs. <span>192 GB</span> of <span>GPU memory.</span></h2>}
          </div>
        </div>
        <div className={s.stage} data-open={open} data-live={live}>
          <img className={s.body} src={art+"body.webp"} width="1224" height="1008" fetchPriority="high" alt="Forge Box Max Dual with two stacked RTX PRO 6000 Blackwell Max-Q graphics cards"/>
          <img className={s.cover} src={art+"cover.webp"} width="1224" height="1008" fetchPriority="high" alt=""/>
          <canvas ref={canvas} tabIndex={open?0:-1} aria-label="Drag to rotate the workstation or use the arrow keys. Click a part for specifications."
            onPointerDown={e=>{if(e.isPrimary)start.current={x:e.clientX,y:e.clientY,moved:false};}}
            onPointerMove={e=>{const d=start.current;if(!d||!open)return;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>4){d.moved=true;if(ready)setLive(true);}}}
            onPointerCancel={()=>{start.current=null;}}
            onPointerUp={e=>{const d=start.current;start.current=null;if(!open||!d||d.moved)return;const r=e.currentTarget.getBoundingClientRect();const id=pick((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);if(id){setPart(id);setMenu(false);}}}
            onKeyDown={e=>{if(e.key.startsWith("Arrow")&&ready){e.preventDefault();setLive(true);scene.current?.orbit(e.key);}if(e.key==="Escape")setPart(null);}}
          />
          {open&&<div className={s.tools}>
            <button title="Inspect components" aria-label="Inspect components" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X size={17}/>:<List size={18}/>}</button>
            {menu&&<div className={s.list}>{pickingOrder.map(id=><button key={id} onClick={()=>{setPart(id);setMenu(false);}}>{parts[id].name}</button>)}</div>}
          </div>}
        </div>
      </div>
    </div>
  </section>;
}
