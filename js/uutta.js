// ================= KIERROS 124: ilmoitus päivityksestä =================
// 1) "Mitä uutta": päävalikko kertoo kerran, mitä edellisen pelikerran jälkeen on tullut. Uusi pelaaja ei näe sitä.
// 2) "Uusi versio on valmis": jos peli on jäänyt auki, se katsoo puolen tunnin välein omalta palvelimeltaan, onko js/palaute.js:ssä uudempi versio. Mitään ei lähetetä.
// UU_UUTTA: uusin ensin, [julkaisun numero, enintään kolme riviä, päivityksen nimi otsikoksi (saa puuttua)]. Lisää rivejä vain, kun pelaaja huomaa muutoksen: ilman riviä ilmoitusta ei tule.
const UU_UUTTA=[
 [78,[LL('Varjot eivät enää värise tietokoneella.','Shadows no longer shimmer on computers.')]],
 [77,[LL('Musiikkinappi avaa soittimen: biisin tiedot, kelaus, tauko ja seuraava biisi.','The music button opens a player with track info, seeking, pause and next track.'),
  LL('Artistien biisit alkavat soida vasta, kun annat luvan.','The artists\' tracks only start playing once you say yes.'),
  LL('Kalja, töykeys ja unohdetut lupaukset lisäävät syntiä. Juttelu ja pidetyt lupaukset keventävät.','Beer, rudeness and forgotten promises add sin. Chats and kept promises ease your conscience.')]],
 [74,[LL('Omatunto näkyy nyt aina muiden mittarien rinnalla. Siitä näet, paljonko syntiä on kertynyt.','Your conscience now always shows next to the other meters. It tells you how much sin you have gathered.')]],
 [73,[uvAika()?LL('Hyvää uutta vuotta! Kylän yössä ammutaan raketteja loppiaiseen asti.','Happy New Year! There are fireworks in the village night until 6 January.'):LL('Ensimmäisten keikkojen pitkä aika lyhenee nyt pikkuhiljaa, kun soitat lisää keikkoja.','The long time at your first gigs now gets shorter little by little as you play more gigs.'),
  LL('Ylärivin nappi kertoo, mihin mikäkin mittari vaikuttaa. Siitä saat ne myös piiloon.','A button in the top row tells you what each meter does. You can hide them there, too.'),
  LL('Seuraava tavoite on nyt yksi keltainen nappi. Koko tekstin näet opasnuolen valikosta.','Your next goal is now one yellow button. See the full text in the guide arrow menu.')],LL('Uudenvuoden päivitys 0.67','New Year Update 0.67')],
 [72,[LL('Ensimmäisillä keikoilla on nyt reilusti aikaa katsella ympärille ennen settiä.','Your first gigs now give you plenty of time to look around before your set.'),
  LL('Studion opastus toimii paremmin, kun pidät puhelinta pystyssä.','The studio guide works better when you hold your phone upright.'),
  LL('Kun vastaat pelin palautekysymykseen, saat 50 € pelirahaa ja vähän syntejä anteeksi.','When you answer one of the game\'s feedback questions, you get 50 € of game money and a few sins forgiven.')]]];
const UU_KEY='sm_uutta',UU_VALI=30*6e4,UU_ODOTA=6*36e5,uuNum=v=>+(/^v(\d+)$/.exec(String(v))||[])[1]||0;
let uuUusi=0,uuKatsottu=Date.now(),uuEi=0,uuRauha=0,uuNayta=/** @type {string[]} */([]),uuOts='';
const uuPaikka=()=>{try{return/^https?:$/.test(location.protocol)&&!pfInArtifact()}catch(e){return false}};
// Ensimmäisellä kerralla (nahty=0) näytetään vain uusin merkintä, muuten kaikki näkemättömät
const uuRivit=(nahty,nyt)=>{const a=UU_UUTTA.filter(u=>u[0]<=nyt&&u[0]>nahty);return(nahty?a:a.slice(0,1)).flatMap(u=>/** @type {string[]} */(u[1])).slice(0,4)};
const uuMerkitse=()=>meLS.set(UU_KEY,String(uuNum(PF_VER)));
on('ready',()=>{if(uuPaikka()&&!pcHas()&&!meStarted())uuMerkitse()});
// meShow('title') kutsuu tätä: ilmoitus tulee, kun musiikki on saanut luvan ja valikko on auki
function uuAvaa(){try{if(!uuPaikka()||meGate()||meBusy()||!pcHas()&&!meStarted())return false;
 const r=uuRivit(+meLS.get(UU_KEY)||0,uuNum(PF_VER));if(!r.length)return false;uuNayta=r;uuOts=String((UU_UUTTA.find(u=>u[0]<=uuNum(PF_VER))||[])[2]||'');uuMerkitse();meShow('uutta');return true}catch(e){return false}}
ME_VIEWS.uutta=()=>'<h2 class="me-h">🌱 '+(uuOts||LL('Saundimetsä päivittyi!','Saundimetsä has been updated!'))+'</h2><ul class="uu-l">'+uuNayta.map(t=>'<li>'+t+'</li>').join('')+'</ul><div class="me-menu">'+
 meBtn('uuOk',LL('Selvä','Got it'),null,{cls:'main'})+meBtn('devlog',LL('Lue lisää','Read more'),LL('Avaa kehityspäiväkirjan','Opens the development diary'))+'</div>';

const UU_T=()=>LL('Pelistä on julkaistu uusi versio. Peli tallentuu ensin ja latautuu sitten uudelleen, joten mitään ei katoa.','A new version of the game is out. The game saves first and then reloads, so nothing is lost.'),
 UU_M=()=>LL('Uusi versio tulee, kun avaat pelin seuraavan kerran','You get the new version the next time you open the game');
ME_VIEWS.versio=()=>'<h2 class="me-h">🌱 '+LL('Uusi versio on valmis','A new version is ready')+'</h2><p>'+UU_T()+'</p><div class="me-menu">'+
 meBtn('uuNyt',LL('Päivitä nyt','Update now'),null,{cls:'main'})+meBtn('uuOk',LL('Myöhemmin','Later'),UU_M())+'</div>';
function uuPaivita(){try{save()}catch(e){}try{sessionStorage.setItem('sm_uud','1')}catch(e){}try{location.reload()}catch(e){}}
function uuAct(a){if(a==='uuOk')meShow(meRoot);else if(a==='uuNyt')uuPaivita();else return false;return true}
function uuKatso(t){if(uuUusi||t-uuKatsottu<UU_VALI||!uuPaikka())return;uuKatsottu=t;
 try{fetch('js/palaute.js',{cache:'no-cache',headers:{'x-sm-tuore':'1'}}).then(r=>r.ok?r.text():'').then(s=>{const n=uuNum((/PF_VER='(v\d+)'/.exec(s)||[])[1]);if(n>uuNum(PF_VER))uuUusi=n}).catch(()=>{})}catch(e){}}
// Kysytään päävalikossa tai kun pelaaja seisoo rauhassa kylässä tai sisällä, ei kesken keikan, matkan tai studion. "Myöhemmin" = kuuteen tuntiin ei kysytä.
on('frame',dt=>{const t=Date.now();uuKatso(t);if(!uuUusi||t<uuEi)return;
 if(meView==='title'){if(!meBusy()&&!igAvoin){uuEi=t+UU_ODOTA;meShow('versio')}return}
 uuRauha=pfkVapaa()?uuRauha+dt:0;if(uuRauha<1.5)return;uuRauha=0;uuEi=t+UU_ODOTA;
 openDlg({por:false,title:'🌱 '+LL('Uusi versio on valmis','A new version is ready'),text:UU_T(),opts:[{t:LL('Päivitä nyt','Update now'),fn:uuPaivita},{t:LL('Myöhemmin','Later'),sub:UU_M(),fn:()=>{}}]})});
addCss(`
.uu-l{margin:0 0 18px;padding-left:22px;display:grid;gap:10px;font-size:17px;line-height:1.4}
@media (max-height:520px) and (min-width:560px){.uu-l{margin-bottom:12px;gap:6px;font-size:16px}:is(.me-v-uutta,.me-v-versio) .me-menu{grid-template-columns:1fr 1fr;max-width:none}}
`/*nimi*/); // merkintä: luokan nimi "uutta" ei ole käännettävää tekstiä
