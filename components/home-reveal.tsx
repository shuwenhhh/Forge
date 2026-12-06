"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, RotateCcw } from "lucide-react";
import { parts, regionParts, componentOrder, type PartId } from "./max-inside/parts";
import { ComponentPhoto } from "./max-inside/component-photo";
import { partSpecs } from "./max-inside/part-specs";
import type { inspectScene } from "./max-inside/inspect-scene";
import s from "./home-reveal.module.css";

const art="/assets/max-reveal/";
type Scene=Awaited<ReturnType<typeof inspectScene>>;
type Regions={w:number;h:number;pixels:Uint8Array};

export function HomeReveal(){
  const [mode,setMode]=useState<"closed"|"pending"|"model"|"photo">("closed");
  const open=mode==="model"||mode==="photo";
  const [inspectable,setInspectable]=useState(false);
  const [coverLoaded,setCoverLoaded]=useState(false);
  const coverImage=useRef<HTMLImageElement>(null),coverButton=useRef<HTMLButtonElement>(null);
  const [part,setPart]=useState<PartId|null>(null),[hover,setHover]=useState<PartId|null>(null);
  const [regions,setRegions]=useState<Regions|null>(null);
  const [status,setStatus]=useState<"loading"|"ready"|"failed">("loading");
  const ready=status==="ready";
  const [near,setNear]=useState(false);
  const stage=useRef<HTMLDivElement>(null), canvas=useRef<HTMLCanvasElement>(null),tint=useRef<HTMLCanvasElement>(null), scene=useRef<Scene|null>(null);
  const pointer=useRef<{id:number;x:number;y:number;ox:number;oy:number;moved:boolean}|null>(null);
  const info = useRef<HTMLElement>(null);
  // Place the first 3D frame behind the cover before the cover moves.
  // A fallback reveal stays on its photo until the visitor deliberately rotates.
  const live=ready && mode!=="photo";
  const active=inspectable?(hover??part):null;
  useEffect(()=>{if(coverImage.current?.naturalWidth)setCoverLoaded(true);},[]);
  useEffect(()=>{
    if(mode!=="pending")return;
    if(status!=="loading"){setMode(ready?"model":"photo");return;}
    const timer=window.setTimeout(()=>setMode(current=>current==="pending"?"photo":current),3500);
    return ()=>window.clearTimeout(timer);
  },[mode,status,ready]);
  useEffect(()=>{
    if(!open)return;
    const cover=coverButton.current;
    if(!cover)return;
    // Flush the opening styles so both the tilt and delayed lift are registered.
    void getComputedStyle(cover).translate;
    let current=true;
    Promise.allSettled(cover.getAnimations().map(a=>a.finished)).then(()=>{
      if(current)setInspectable(true);
    });
    return ()=>{current=false;};
  },[open]);
  useEffect(()=>{
    if(inspectable && (document.activeElement===document.body || document.activeElement===coverButton.current))
      canvas.current?.focus({preventScroll:true});
  },[inspectable]);
  function selectFromTower(id: PartId) {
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
    if(live){scene.current?.tint(active);return;}
    const ctx=tint.current?.getContext("2d");if(!ctx||!regions)return;
    const {w,h,pixels}=regions;ctx.clearRect(0,0,w,h);if(!active)return;
    const image=ctx.createImageData(w,h);
    for(let i=0;i<pixels.length;i++)if(regionParts[pixels[i]-1]===active){const j=i*4;image.data[j]=255;image.data[j+1]=165;image.data[j+2]=42;image.data[j+3]=152;}
    ctx.putImageData(image,0,0);
  },[active,regions,live]);
  function hit(e:React.PointerEvent<HTMLCanvasElement>){
    const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    if(x<0||x>=1||y<0||y>=1)return null;
    if(live)return scene.current?.hit(x,y)??null;
    return regions?regionParts[regions.pixels[Math.floor(y*regions.h)*regions.w+Math.floor(x*regions.w)]-1]??null:null;
  }
  function uncover(){setMode(ready?"model":status==="failed"?"photo":"pending");}
  function close(){setInspectable(false);setMode("closed");setPart(null);setHover(null);pointer.current=null;scene.current?.reset();requestAnimationFrame(()=>coverButton.current?.focus({preventScroll:true}));}
  function rotate(dx:number,dy:number){if(!inspectable||!ready)return;if(mode==="photo")setMode("model");setHover(null);scene.current?.orbit(dx,dy);}
  return <section id="inside-max" className={s.inside} aria-labelledby="inside-title">
      <header><p>FORGE BOX MAX DUAL</p><h2 id="inside-title">What’s Inside</h2></header>
      <div className={s.insideGrid}>
        <div>
          <div ref={stage} className={s.stage} data-open={open} data-inspectable={inspectable} data-cover-loaded={coverLoaded} data-live={live} data-tint={active??""}>
            <img src={art+"body.webp"} width="1224" height="1008" loading="lazy" alt={open?"Open Forge tower with two RTX PRO 6000 Blackwell Max-Q GPUs":"Forge Box Max Dual with its side panel closed"}/>
            <canvas className={s.tint} ref={tint} width={regions?.w??680} height={regions?.h??560} aria-hidden="true"/>
            <canvas className={s.model} ref={canvas} tabIndex={inspectable?0:-1} aria-hidden={!inspectable} aria-label="Inspect the workstation. Drag to rotate, or use arrow keys. Choose any component from the adjacent menu."
              onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,moved:false};e.currentTarget.setPointerCapture(e.pointerId);}}
              onPointerMove={e=>{const d=pointer.current;if(!d){if(e.pointerType==="mouse")setHover(hit(e));return;}if(d.id!==e.pointerId)return;
                if(Math.hypot(e.clientX-d.ox,e.clientY-d.oy)>5)d.moved=true;
                if(d.moved)rotate(e.clientX-d.x,e.clientY-d.y);
                d.x=e.clientX;d.y=e.clientY;}}
              onPointerUp={e=>{const d=pointer.current;pointer.current=null;if(d&&!d.moved){const id=hit(e);if(id)selectFromTower(id);}}}
              onPointerCancel={()=>{pointer.current=null;setHover(null);}} onPointerLeave={()=>setHover(null)}
              onKeyDown={e=>{if(inspectable&&ready&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();rotate(e.key==="ArrowLeft"?-15:e.key==="ArrowRight"?15:0,e.key==="ArrowUp"?-15:e.key==="ArrowDown"?15:0);}}}/>
            <button ref={coverButton} className={s.cover} aria-expanded={open} aria-busy={mode==="pending"} tabIndex={open?-1:0} aria-label="Lift off the side panel" aria-hidden={open} disabled={open} onClick={uncover}>
              <img ref={coverImage} onLoad={()=>setCoverLoaded(true)} src={art+"cover.webp"} width="1224" height="1008" loading="lazy" alt=""/><span className={s.tab} aria-hidden="true"><ArrowUp size={20} strokeWidth={2}/></span>
            </button>
          </div>
          {inspectable&&<div className={s.under}><span>{ready?"Drag to rotate · Select a component":"Select a component"}</span><button onClick={close}><RotateCcw size={14}/> Close panel</button></div>}
        </div>
        <aside ref={info} className={s.info} aria-label="Component specifications">
          {inspectable&&<label>Component<select value={part??""} onChange={e=>{setPart((e.target.value||null) as PartId|null);setHover(null);}}>
            <option value="">Select a component</option>{componentOrder.map(id=><option key={id} value={id}>{parts[id].name}</option>)}</select></label>}
          <div aria-live="polite">
            {part?<><h3>{parts[part].value}</h3><ComponentPhoto key={part} id={part}/><dl>{partSpecs[part].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><p>{parts[part].detail}</p></>:
              <><h3>{inspectable?"Two GPUs. 192 GB of GPU memory.":"Look inside Forge Max."}</h3><p>{inspectable?"Hover over a part to highlight it. Select it to see its specifications.":"Click the side panel to reveal the build."}</p></>}
          </div>
        </aside>
      </div>
    </section>;
}
