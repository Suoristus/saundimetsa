// ================= main.js: pääsilmukka ja käynnistys (ladataan viimeisenä) =================
let last=0,frameErrT=0;
// Seuraava ruutu ajastetaan ensin: yksittäinen virhe näkymän päivityksessä tai piirrossa ei saa pysäyttää koko peliä
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;time+=dt;const sc=SCREENS[screen];
 try{cx.imageSmoothingQuality='high'; // K53: pienennetyt kuvat siistimmin (koon muutos nollaa asetuksen)
  if(sc){const odota=window.MB_PYSTY&&!sc.runInDlg;if(!odota&&(!dlg||sc.runInDlg))sc.upd(dt);if(!odota&&SCREENS[screen]===sc&&!(window.ME_3D===1&&window.SM_LAMMIN))sc.draw()}}
 catch(e){const n=Date.now();if(n-frameErrT>3000){frameErrT=n;console.error('frame '+screen,e)}try{cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1}catch(x){}}
 emit('frame',dt)}
loadGame();renderHud();emit('ready');requestAnimationFrame(frame);
