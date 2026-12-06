"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, RotateCcw } from "lucide-react";
import { parts, regionParts, componentOrder, type PartId } from "./max-inside/parts";
import { ComponentPhoto } from "./max-inside/component-photo";
import { partSpecs } from "./max-inside/part-specs";
import type { inspectScene } from "./max-inside/inspect-scene";
import s from "./home-reveal.module.css";

const art="/assets/max-reveal/";
type Scene=Awaited<ReturnType<typeof inspectScene>>;
type Regions={w:number;h:number;pixels:Uint8Array};

export function HomeReveal(){
  const [part,setPart]=useState<PartId|null>("graphics"),[hover,setHover]=useState<PartId|null>(null);
  const anchor=useRef<(()=>{x:number;y:number}|null)|null>(null);
  const [marker,setMarker]=useState<{x:number;y:number}|null>(null);
  const [regions,setRegions]=useState<Regions|null>(null);
  const [status,setStatus]=useState<"loading"|"ready"|"failed">("loading");
  const ready=status==="ready";
  const [near,setNear]=useState(false);
  const stage=useRef<HTMLDivElement>(null), canvas=useRef<HTMLCanvasElement>(null),tint=useRef<HTMLCanvasElement>(null), scene=useRef<Scene|null>(null);
  const pointer=useRef<{id:number;x:number;y:number;ox:number;oy:number;moved:boolean}|null>(null);
  const info = useRef<HTMLElement>(null);
  const live=ready;
  const active=hover??part;
  useEffect(()=>{
    if(!regions||!part)return;
    selectFromMenu(part);
    // Re-anchor the selection when the live model replaces the fallback image.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[regions,live]);
  function selectFromMenu(id:PartId|null){
    setPart(id);setHover(null);setMarker(null);anchor.current=null;
    if(!id||!regions)return;
    // Pick a representative visible point; never label an occluding surface.
    const {w,h,pixels}=regions;
    for(let x=Math.floor(w*.35);x<w;x+=9)for(let y=0;y<h;y+=3){
      if(regionParts[pixels[y*w+x]-1]!==id)continue;
      const u=(x+.5)/w,v=(y+.5)/h;
      if(!live||scene.current?.hit(u,v)===id){anchor.current=live?scene.current?.anchor(u,v)??null:null;setMarker({x:u,y:v});return;}
      break;
    }
  }
  function selectFromTower(id: PartId,e:React.PointerEvent<HTMLCanvasElement>) {
    const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;anchor.current=live?scene.current?.anchor(x,y)??null:null;setMarker({x,y});
    setPart(id);
    if (matchMedia("(max-width: 700px)").matches) {
      requestAnimationFrame(() => {
        const panel = info.current;
        if (panel && panel.getBoundingClientRect().top > innerHeight * .55)
          panel.scrollIntoView({block:"start", behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
      });
    }
  }
  useEffect(()=>{
    const controller=new AbortController();
    const ob=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;ob.disconnect();setNear(true);
      void fetch(art+"regions.bin",{signal:controller.signal}).then(r=>r.arrayBuffer()).then(buf=>{
        const v=new DataView(buf),w=v.getUint16(0,true),h=v.getUint16(2,true),pixels=new Uint8Array(w*h);
        for(let i=4,n=0;i+2<v.byteLength;i+=3){const end=n+v.getUint16(i,true);pixels.fill(v.getUint8(i+2),n,end);n=end;}
        if(!controller.signal.aborted)setRegions({w,h,pixels});
      }).catch(()=>{});
    },{rootMargin:"300px"});ob.observe(stage.current!);
    return ()=>{ob.disconnect();controller.abort();};
  },[]);
  useEffect(()=>{
    if(!near)return;const controller=new AbortController(), el=canvas.current!;
    function lost(){setStatus("failed");}
    el.addEventListener("webglcontextlost",lost);
    void import("./max-inside/inspect-scene").then(async({inspectScene})=>{
      if(controller.signal.aborted)return;const model=await inspectScene(el,controller.signal);
      if(controller.signal.aborted){model.dispose();return;}
      scene.current=model;setStatus("ready");
    }).catch(()=>{if(!controller.signal.aborted)setStatus("failed");});
    return ()=>{controller.abort();el.removeEventListener("webglcontextlost",lost);scene.current?.dispose();scene.current=null;};
  },[near]);
  useEffect(()=>{
    if(live){scene.current?.tint(active,!!hover);return;}
    const ctx=tint.current?.getContext("2d");if(!ctx||!regions)return;
    const {w,h,pixels}=regions;ctx.clearRect(0,0,w,h);if(!active)return;
    const image=ctx.createImageData(w,h);
    for(let i=0;i<pixels.length;i++)if(regionParts[pixels[i]-1]===active){const j=i*4;image.data[j]=255;image.data[j+1]=165;image.data[j+2]=42;image.data[j+3]=hover?112:26;}
    ctx.putImageData(image,0,0);
  },[active,regions,live,hover]);
  function hit(e:React.PointerEvent<HTMLCanvasElement>){
    const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    if(x<0||x>=1||y<0||y>=1)return null;
    if(live)return scene.current?.hit(x,y)??null;
    return regions?regionParts[regions.pixels[Math.floor(y*regions.h)*regions.w+Math.floor(x*regions.w)]-1]??null:null;
  }
  function rotate(dx:number,dy:number){if(!ready)return;setHover(null);scene.current?.orbit(dx,dy);setMarker(anchor.current?.()??null);}
  return <section id="inside-max" className={s.inside} aria-labelledby="inside-title">
      <header><p>FORGE BOX MAX DUAL</p><h2 id="inside-title">What’s Inside</h2></header>
      <div className={s.insideGrid}>
        <div>
          <div ref={stage} className={s.stage} data-live={live} data-tint={active??""}>
            <img src={art+"body.webp"} width="1224" height="1008" loading="lazy" alt="Open Forge tower with two RTX PRO 6000 Blackwell Max-Q GPUs"/>
            <canvas className={s.tint} ref={tint} width={regions?.w??680} height={regions?.h??560} aria-hidden="true"/>
            <canvas className={s.model} ref={canvas} tabIndex={0} aria-label="Inspect the workstation. Drag to rotate, or use arrow keys. Choose any component from the adjacent menu."
              onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,moved:false};e.currentTarget.setPointerCapture(e.pointerId);}}
              onPointerMove={e=>{const d=pointer.current;if(!d){if(e.pointerType==="mouse")setHover(hit(e));return;}if(d.id!==e.pointerId)return;
                if(Math.hypot(e.clientX-d.ox,e.clientY-d.oy)>5)d.moved=true;
                if(d.moved)rotate(e.clientX-d.x,e.clientY-d.y);
                d.x=e.clientX;d.y=e.clientY;}}
              onPointerUp={e=>{const d=pointer.current;pointer.current=null;if(d&&!d.moved){const id=hit(e);if(id)selectFromTower(id,e);}}}
              onPointerCancel={()=>{pointer.current=null;setHover(null);}} onPointerLeave={()=>setHover(null)}
              onKeyDown={e=>{if(ready&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();rotate(e.key==="ArrowLeft"?-15:e.key==="ArrowRight"?15:0,e.key==="ArrowUp"?-15:e.key==="ArrowDown"?15:0);}}}/>
            {part&&marker&&(!hover||hover===part)&&<span aria-hidden="true" className={s.leader} style={{left:marker.x*100+"%",top:marker.y*100+"%"}}/>}
          </div>
          <div className={s.under}>
            {ready&&<span><RotateCcw size={15}/> Drag to rotate</span>}
            <label className={s.picker}><span>Components</span><ChevronDown size={13}/><select aria-label="Choose a component" value={part??""} onChange={e=>selectFromMenu((e.target.value||null) as PartId|null)}>
              <option value="">Select a component</option>{componentOrder.map(id=><option key={id} value={id}>{parts[id].name}</option>)}</select></label>
          </div>
        </div>
        <aside ref={info} className={s.info} aria-label="Component specifications">
          <div aria-live="polite">
            {part?<div key={part}>
              <div className={s.eyebrow}>{part==="graphics"?"Graphics":parts[part].name}</div>
              <h3>{part==="graphics"?"RTX PRO 6000 Blackwell Max-Q":parts[part].value}</h3>
              {part==="graphics"?<><div className={s.facts}><span>2 cards</span><span>96 GB per card</span></div><strong className={s.total}>192 GB total</strong></>:
                <dl>{partSpecs[part].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
              <ComponentPhoto key={part} id={part}/>
              <details className={s.more}><summary>Component details</summary><p>{parts[part].detail}</p></details>
            </div>:
              <><h3>Two GPUs. 192 GB of GPU memory.</h3><p>Select a part to see its specifications.</p></>}
          </div>
        </aside>
      </div>
    </section>;
}
