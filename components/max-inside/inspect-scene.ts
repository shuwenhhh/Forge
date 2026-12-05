import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { assetRoot, pickingOrder, type PartId } from "./parts";

// The inspector keeps every component in place while changing its material.
export async function inspectScene(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const response = await fetch(assetRoot + "tower.glb.gz", {signal});
  if (!response.ok) throw new Error("Model unavailable");
  const bytes = await response.arrayBuffer();
  const glb = new Uint8Array(bytes)[0] === 31
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : bytes;
  const {scene:model} = await new GLTFLoader().parseAsync(glb,"");
  const originals = new Set<T.Material>();
  const meshes: {mesh:T.Mesh; original:T.Material|T.Material[]; id:PartId}[] = [];
  for (const id of pickingOrder) model.getObjectByName(id)?.traverse(obj=>{
    if (obj instanceof T.Mesh) {
      meshes.push({mesh:obj,original:obj.material,id}); obj.userData.part=id;
      for (const mat of [].concat(obj.material)) originals.add(mat);
    }
  });
  function releaseModel(){for(const {mesh} of meshes)mesh.geometry.dispose(); originals.forEach(m=>m.dispose());}
  if(signal.aborted){releaseModel();throw new Error("Cancelled");}
  let renderer:T.WebGLRenderer;
  try { renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}); } catch(e){releaseModel();throw e;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75)); renderer.setClearColor(0,0);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const world=new T.Scene(); world.add(model,new T.HemisphereLight(0xffffff,0xb8c0c6,1));
  const pmrem=new T.PMREMGenerator(renderer), room=new RoomEnvironment(), env=pmrem.fromScene(room,.04);
  room.dispose();pmrem.dispose();world.environment=env.texture;world.environmentIntensity=.85;
  const key=new T.DirectionalLight(0xfffaf3,2.25);key.position.set(-4,9,7);world.add(key);
  const highlight=new T.MeshStandardMaterial({color:0xffad31,emissive:0xdd780a,emissiveIntensity:.32,metalness:.18,roughness:.45,side:T.DoubleSide});
  const camera=new T.OrthographicCamera(-4,4,3,-3,.02,110);
  const target=new T.Vector3(0,2.57,0), angle=new T.Spherical().setFromVector3(new T.Vector3(7,3.05,21.4));
  const initial=angle.clone();const ray=new T.Raycaster();
  function draw(){camera.position.setFromSpherical(angle).add(target);camera.lookAt(target);camera.updateMatrixWorld();renderer.render(world,camera);}
  function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);
    camera.top=3.695*h/w;camera.bottom=-camera.top;camera.right=3.695;camera.left=-camera.right;camera.updateProjectionMatrix();draw();}
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  return {
    orbit(dx:number,dy:number){angle.theta-=dx*.009;angle.phi=T.MathUtils.clamp(angle.phi-dy*.009,.1,Math.PI-.1);draw();},
    reset(){angle.copy(initial);draw();},
    hit(x:number,y:number):PartId|null{ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera);return ray.intersectObject(model,true)[0]?.object.userData.part??null;},
    tint(id:PartId|null){for(const {mesh,original,id:key} of meshes)mesh.material=key===id?highlight:original;draw();},
    dispose(){observer.disconnect();releaseModel();highlight.dispose();env.dispose();renderer.dispose();}
  };
}
