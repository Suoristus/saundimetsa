import * as T from './lib/three.module.js';

// Kodin talo ja metsän kasvusto. Muut kylän mallit: k73.js.
export const catalog={
 home:'buildings/home.glb',
 brush:'seasons/metsa_kasvusto_kevyt.glb',
 reed:'seasons/ranta_kaisla.glb',
 rock:'seasons/ranta_kivet.glb'
};

export async function decodeGLB(buffer){
 const {GLTFLoader}=await import('./lib/GLTFLoader.js');
 const header=new DataView(buffer);
 if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2||
    header.getUint32(8,true)!==buffer.byteLength)throw Error('Virheellinen GLB');
 const data=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,header.getUint32(12,true))));
 if([...data.images||[],...data.buffers||[]].some(o=>o.uri))throw Error('Ulkoisia tiedostoja, pakkaa ne GLB:hen');
 const model=await new GLTFLoader().parseAsync(buffer,'');
 model.scene.updateMatrixWorld(true);
 let meshes=0;
 model.scene.traverse(m=>{
  if(!m.isMesh)return;
  meshes++;
  if(!m.geometry.attributes.position?.count)throw Error('Tyhjä geometria');
  if(m.material?.map&&!m.geometry.attributes.uv)throw Error('UV puuttuu');
 });
 const bounds=new T.Box3().setFromObject(model.scene,true);
 if(!meshes||!Number.isFinite(bounds.min.y)||!(bounds.max.y>bounds.min.y))throw Error('Mallin mitat puuttuvat');
 return model;
}

async function load(id){
 const res=await fetch(new URL('./assets/'+catalog[id],import.meta.url),{signal:AbortSignal.timeout(10000)});
 if(!res.ok)throw Error('HTTP '+res.status);
 return (await decodeGLB(await res.arrayBuffer())).scene;
}

// Sama keskeneräinen lataus palvelee kaikkia kutsujia. Virheen voi yrittää uudelleen.
export function modelCache(read=load){
 const pending=new Map();
 return id=>{
  if(!pending.has(id))pending.set(id,Promise.resolve().then(()=>read(id)).catch(err=>{
   pending.delete(id);
   console.warn('GLB / '+id,err.message);
   return null;
  }));
  return pending.get(id);
 };
}
