"use client";

import { useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { assetRoot, parts, type PartId } from "./parts";
import s from "./component-photo.module.css";

type View = readonly [file: string, label: string, alt: string];
const views: Record<PartId, readonly View[]> = {
  processor: [["processor-reference","Processor face","Threadripper 7960X markings on the metal heat spreader inside its orange carrier."],["processor","Model view","Angled view of the processor and carrier from the Forge model."]],
  board: [["board-reference","Board face","ASUS workstation motherboard showing the sTR5 socket, memory slots and PCIe connectors."],["board","Model view","Motherboard from the illustrated build, viewed from an angle."]],
  memory: [["memory","One module","DDR5 registered memory module with its contact edge and memory chips."],["memory-set","Four modules","Four DDR5 modules shown together."]],
  storage: [["storage-reference","SSD face","M.2 drive with its controller, flash packages, keyed connector and mounting notch."],["storage","Model view","The M.2 module as depicted in the Forge assembly."]],
  graphics1: [["graphics1","Upper card","Upper Max-Q card showing the fan, shroud and finned edge."],["graphics-pair","Both cards","Two matching Max-Q cards arranged together."]],
  graphics2: [["graphics2","Lower card","Lower Max-Q card seen from its bracket end, with the cooler and connector visible."],["graphics-pair","Both cards","Two matching Max-Q cards arranged together."]],
  intake: [["intake","Front intake","Front intake assembly with two fans, their frames and blades."]],
  cooling: [["cooling","CPU cooler","CPU cooler assembly with its radiator, three fans, hoses and cooling block."]],
  chassis: [["chassis-studio","Studio view","Graphite Forge tower with its side panel removed, showing the punched ventilation grille, cable openings and expansion slots."],["chassis","Model view","Open chassis showing the motherboard tray, rear expansion slots and lower compartment."]],
  power: [["power","Power supply","Modular power supply enclosure and cable sockets."]],
};

export function ComponentPhoto({ id }: {id:PartId}) {
  const gallery=views[id],primary=gallery[0];
  const [index,setIndex]=useState(0);
  const modal=useRef<HTMLDialogElement>(null);
  const src=(view:View)=>(view[0]===parts.chassis.image?assetRoot:"/assets/part-closeups/")+view[0]+".webp";
  return <div className={s.gallery}>
    <button type="button" className={s.preview} aria-label={"Enlarge "+parts[id].name+" illustration"}
      onClick={()=>{setIndex(0);modal.current?.showModal();}}>
      <img src={src(primary)} width={1536} height={1024} alt={primary[2]} decoding="async"/>
      <span><Maximize2 size={16} aria-hidden="true"/></span>
    </button>
    <dialog ref={modal} className={s.modal} aria-label={parts[id].name+" illustrations"}
      onClick={e=>{if(e.target===modal.current)modal.current.close();}}>
      <div className={s.sheet}>
        <div className={s.top}><div><small>{parts[id].name} · Component illustration</small><h4>{parts[id].value}</h4></div>
          <button autoFocus type="button" aria-label="Close enlarged image" onClick={()=>modal.current?.close()}><X size={22}/></button>
        </div>
        { /* The high-resolution views are requested only for the selected part. */ }
        <img className={s.large} width={1536} height={1024} src={src(gallery[index])} alt={gallery[index][2]}/>
        {gallery.length>1&&<div className={s.angles} role="group" aria-label="Illustration views">
          {gallery.map((v,i)=><button type="button" key={v[0]} aria-pressed={index===i} onClick={()=>setIndex(i)}>{v[1]}</button>)}
        </div>}
      </div>
    </dialog>
  </div>;
}
