"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { buildTime } from "@/lib/order";
import { parts, pickingOrder, type PartId } from "./max-inside/parts";
import { partSpecs } from "./max-inside/part-specs";
import type { inspectScene } from "./max-inside/inspect-scene";
import s from "./home-reveal.module.css";

const art="/assets/max-reveal/";
type Scene=Awaited<ReturnType<typeof inspectScene>>;
type Regions={w:number;h:number;pixels:Uint8Array};

export function HomeReveal(){
  const [open,setOpen]=useState(false),[live,setLive]=useState(false);
  const [part,setPart]=useState<PartId|null>(null),[hover,setHover]=useState<PartId|null>(null);
  const [regions,setRegions]=useState<Regions|null>(null);
  const [ready,setReady]=useState(false);
  const stage=useRef<HTMLDivElement>(null), canvas=useRef<HTMLCanvasElement>(null),tint=useRef<HTMLCanvasElement>(null), scene=useRef<Scene|null>(null);
  const pointer=useRef<{id:number;x:number;y:number;ox:number;oy:number;moved:boolean}|null>(null);
  const active=hover??part;
  useEffect(()=>{
    const controller=new AbortController();
    const ob=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;ob.disconnect();
      void fetch(art+"regions.bin",{signal:controller.signal}).then(r=>r.arrayBuffer()).then(buf=>{
        const v=new DataView(buf),w=v.getUint16(0,true),h=v.getUint16(2,true),pixels=new Uint8Array(w*h);
        for(let i=4,n=0;i+2<v.byteLength;i+=3){const end=n+v.getUint16(i,true);pixels.fill(v.getUint8(i+2),n,end);n=end;}
        if(!controller.signal.aborted)setRegions({w,h,pixels});
      }).catch(()=>{});
    },{rootMargin:"300px"});ob.observe(stage.current!);
    return ()=>{ob.disconnect();controller.abort();};
  },[]);
  useEffect(()=>{
    if(!open)return;const controller=new AbortController(), el=canvas.current!;
    function lost(){setLive(false);setReady(false);}
    el.addEventListener("webglcontextlost",lost);
    void import("./max-inside/inspect-scene").then(async({inspectScene})=>{
      if(controller.signal.aborted)return;const model=await inspectScene(el,controller.signal);
      if(controller.signal.aborted){model.dispose();return;}
      scene.current=model;setReady(true);
    }).catch(()=>{});
    return ()=>{controller.abort();el.removeEventListener("webglcontextlost",lost);scene.current?.dispose();scene.current=null;};
  },[open]);
  useEffect(()=>{
    if(live){scene.current?.tint(active);return;}
    const ctx=tint.current?.getContext("2d");if(!ctx||!regions)return;
    const {w,h,pixels}=regions;ctx.clearRect(0,0,w,h);if(!active)return;
    const id=pickingOrder.indexOf(active)+1,image=ctx.createImageData(w,h);
    for(let i=0;i<pixels.length;i++)if(pixels[i]===id){const j=i*4;image.data[j]=255;image.data[j+1]=165;image.data[j+2]=42;image.data[j+3]=152;}
    ctx.putImageData(image,0,0);
  },[active,regions,live]);
  function hit(e:React.PointerEvent<HTMLCanvasElement>){
    const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    if(x<0||x>=1||y<0||y>=1)return null;
    if(live)return scene.current?.hit(x,y)??null;
    return regions?pickingOrder[regions.pixels[Math.floor(y*regions.h)*regions.w+Math.floor(x*regions.w)]-1]??null:null;
  }
  function close(){setOpen(false);setLive(false);setReady(false);setPart(null);setHover(null);pointer.current=null;}
  return <>
    <section className={s.hero} id="workstations" aria-label="Explore Forge Box Max Dual"><div className={s.layout}>
      <div className={s.copy}><div className={s.intro}>
        <h1>Private AI for your team.</h1>
        <p>Run models and work with your company’s documents on one computer, in your office.</p>
        <div className={s.actions}><a href="#inside-max">Look inside</a><a href="/order/">Order</a></div>
        <small>{buildTime}</small>
      </div></div>
      <div className={s.stage}><img src={art+"body.webp"} width="1224" height="1008" fetchPriority="high" alt="Forge Box Max Dual office tower"/><img src={art+"cover.webp"} width="1224" height="1008" fetchPriority="high" alt=""/></div>
    </div></section>
    <section id="inside-max" className={s.inside} aria-labelledby="inside-title">
      <header><p>FORGE BOX MAX DUAL</p><h2 id="inside-title">What’s Inside</h2></header>
      <div className={s.insideGrid}>
        <div>
          <div ref={stage} className={s.stage} data-open={open} data-live={live} data-tint={active??""}>
            <img src={art+"body.webp"} width="1224" height="1008" alt="Open Forge tower with two RTX PRO 6000 Blackwell Max-Q GPUs"/>
            <canvas className={s.tint} ref={tint} width={regions?.w??680} height={regions?.h??560} aria-hidden="true"/>
            <canvas className={s.model} ref={canvas} tabIndex={open?0:-1} aria-label="Inspect the workstation. Drag to rotate, or use arrow keys. Choose any component from the adjacent menu."
              onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,moved:false};e.currentTarget.setPointerCapture(e.pointerId);}}
              onPointerMove={e=>{const d=pointer.current;if(!d){if(e.pointerType==="mouse")setHover(hit(e));return;}if(d.id!==e.pointerId)return;
                if(Math.hypot(e.clientX-d.ox,e.clientY-d.oy)>5)d.moved=true;
                if(d.moved&&ready){setHover(null);setLive(true);scene.current?.orbit(e.clientX-d.x,e.clientY-d.y);}
                d.x=e.clientX;d.y=e.clientY;}}
              onPointerUp={e=>{const d=pointer.current;pointer.current=null;if(d&&!d.moved){const id=hit(e);if(id)setPart(id);}}}
              onPointerCancel={()=>{pointer.current=null;setHover(null);}} onPointerLeave={()=>setHover(null)}
              onKeyDown={e=>{if(ready&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();setLive(true);setHover(null);scene.current?.orbit(e.key==="ArrowLeft"?-15:e.key==="ArrowRight"?15:0,e.key==="ArrowUp"?-15:e.key==="ArrowDown"?15:0);}}}/>
            <button className={s.cover} tabIndex={open?-1:0} aria-label="Slide the side panel open" aria-hidden={open} disabled={open} onClick={()=>setOpen(true)}>
              <img src={art+"cover.webp"} width="1224" height="1008" alt=""/><span className={s.wash}/><span className={s.tab}><ArrowLeft size={16}/> Open panel</span>
            </button>
          </div>
          {open&&<div className={s.under}><span>{ready?"Drag to rotate · Select a component":"Select a component"}</span><button onClick={close}><RotateCcw size={14}/> Close panel</button></div>}
        </div>
        <aside className={s.info} aria-label="Component specifications">
          {open&&<label>Component<select value={part??""} onChange={e=>{setPart((e.target.value||null) as PartId|null);setHover(null);}}>
            <option value="">Select a component</option>{pickingOrder.map(id=><option key={id} value={id}>{parts[id].name}</option>)}</select></label>}
          <div aria-live="polite">
            {part?<><h3>{parts[part].value}</h3><dl>{partSpecs[part].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><p>{parts[part].detail}</p></>:
              <><h3>{open?"Explore the components.":"Open the side panel."}</h3><p>{open?"Hover over a part to highlight it. Select it to see its specifications.":"Select the amber panel to see the two GPUs and the hardware around them."}</p></>}
          </div>
        </aside>
      </div>
    </section>
  </>;
}
