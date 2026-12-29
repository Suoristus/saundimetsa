// Esilataus: hahmot kootaan pala kerrallaan ja varjostimet käännetään taustalla, ennen kuin näkymä avautuu (K115).
// Muuten ensimmäinen kuva ja jokainen uusi pinta pysäyttäisivät pelin hetkeksi.
// view: {scene, camera, scenes?, prep?(ms)}. scenes = [[scene,camera],…], jos näkymässä on monta kohtausta. prep tekee työtä enintään noin ms verran ja palauttaa true, kun kaikki on valmista.
export function preload(view,{limit=7,slice=10}={}){
 let stage=0;const t0=performance.now();
 // Palauttaa true, kun näkymän saa näyttää. hurry = peli ei voi odottaa.
 return function step(renderer,hurry=false){
  if(stage>2)return true;
  if(hurry||performance.now()-t0>limit*1e3){stage=3;return true}
  if(stage===0){if(view.prep&&!view.prep(slice))return false;stage=1}
  if(stage===1){for(const [s,c] of view.scenes||[[view.scene,view.camera]])renderer.compile(s,c);stage=2;return false}
  if(!renderer.info.programs.every(p=>p.isReady()))return false;
  stage=3;return true;
 };
}
// Työjono: jobs = funktioita. Palauttaa prep-funktion.
export const queue=jobs=>(ms=1e9)=>{const t0=performance.now();while(jobs.length&&performance.now()-t0<ms)jobs.shift()();return!jobs.length};
