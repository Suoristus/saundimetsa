// Sama kuvaluettelo pelille ja offline-välimuistille. Numerot vastaavat piirrosarkkeja ja ovat pysyviä:
// tyhjä paikka on kuva, jonka 3D-näkymä korvasi (K89). Uusi kuva luettelon loppuun.
const PX_FILES=['',
 '','','','','','','','08_ui_paneeli_9slice.png','09_ui_napit_ja_hud.png','10_logo_saundimetsa.png',
 '','','','','','','','','','',
 '','','','','','','','','','',
 '','','','34_dialogimuotokuvat_pixel.png',
 '','','','','','',
 '','','','',
 '','','','',
 '','','','',
 '','','','','','','','',
 '','','','','','','','','','',
 ''
].map(f=>f?'assets/pixel-proto/'+f:'');
function pxUrl(n){return PX_FILES[n]||''}
function pxImg(n){return asImg('px'+n)}
// Kuvat kansiosta stadi/: kolme ensimmäistä ovat Kallion kommuunin tarinan kuvat (career.js), sitten matkakuvat dialogeihin.
const PX_STADI=[
 'kommuuni','levykauppa','ratikkapysakki','kiertue_tallinnan_lautta','kiertue_yojuna',
 // Tallinnan ja Temppelin kadut piirtyvät vielä 2D:nä (kaupunki.js)
 'archie_jacobson','sirke','astra_jarvenranta','astra_kaatunut_puu','astra_kanto_sienet','astra_koivu',
 'astra_manty','astra_nuotio','astra_teltta_ryhma','kallio_penkki_istutus','kallio_puistopuu_1','kallio_puistopuu_2',
 'katu_mainospilari','katu_pyorarivi','katulamppu','kaupunkitalo_funkis','kaupunkitalo_jugend','kaupunkitalo_punatiili',
 'keskusta_arvorakennus','masala_bussipysakki','otakko_toisen','pasila_kerrostalo_1','porvoo_mukula_katu','porvoo_puutalo',
 'rotuaari_talo','sisapiha_penkki','sisapiha_poyta','sisapiha_pyorateline','sisapiha_roskakatos','stadi_bussi',
 'stadi_kioski','stadi_kulmatalo_baari','stadi_rapattu_talo','stadi_roskis_tolppa','temppeli_kallio','ulk_tallinna_terminaali',
 'ulk_tallinna_vanhakaupunki','viro_lautta_laituri'
].map(n=>'assets/pixel-proto/stadi/'+n+'.png');
// Pelin 3D-malleista piirretyt kuvat: assets/kuvat/<ryhmä>/<nimi>.webp (tools/kuvaamo.mjs). sw.js ja tools/test-pixel.js lukevat tämän luettelon.
const PX_KUVAT={
 hahmot:('tuija riekko liekki dimmu mohikaani pahlav joro joro_vaimo eemeli simeoni archie marjaana sirke tino retu fiia kaisu udde teno kerem aylin cemal defne hatice ta_liisa ta_pena ta_maija mummo pertti reiska jonne tapsa make henna '+
  'kelo sirkka kauko sirpa linnea aamu toivo ukko ritu laina sanna kike kyosti helmi jussi pentti fanni faija katu suorat reijo kasimir kuukkeli pena poliisi taksi tomi dolma olio omistaja mahesh kerjalainen pirista mirri').split(' '),
 laitteet:('synth0 synth1 synth2 synth3 mon0 mon1 mon2 mon3 fx0 fx1 fx2 fx3 dm muuk ehon kangas sampler decks phones ctrl pa smoke recorder press usb lights deco van chair lamppu tulpat evas akasha0 akasha '+
  'hyd seq seq2 mem pump arp').split(' '),
 kuvakkeet:['tavarat']
};
function pxKuva(d,n){return'assets/kuvat/'+d+'/'+n+'.webp'}
// Tavarakuvakkeet: pelin oma 3D-kuva emojin tilalle dialogeissa, ilmoituksissa ja valikoissa. Yksi arkki, 10 saraketta;
// järjestys on sama kuin proto3d/esineet.js:ssä. Ennen kuvan latausta ja testeissä emoji jää näkyviin.
const PX_EMO=('kalja🍺 tuopit🍻 kahvi☕ tee🍵 teepannu🫖 teltta🎪 leiri⛺🏕 kuulokkeet🎧 levy💿📀 mikki🎤 studiomikki🎙 mikseri🎛 liuku🎚 sulka🪶 kaaro📜 syntikka🎹 vihko📓📒📔 kirja📖📚 lippu🎟🎫 rumpu🥁 '+
 'kasirumpu🪘 kamera📸📷 nasta📌📍 lentokone✈🛫🛬 lehti📰🗞 kivi🪨 talo🏠🏡 viini🍷 sieni🍄 pisara💧 sauna🛖 levyke💾 kitara🎸 jaa🧊 bussi🚌 paku🚐 postilaatikko📮📬 kaiutin🔊🔈 kori🧺 kynttila🕯 '+
 'kasetti📼 mitali🏅🥇 halko🪵 lippis🧢 lyhty🏮 lahja🎁 puhelin📱📞 radio📻 kulho🥣 pata🍲 kala🐟 makkara🌭 karry🛒 pokaali🏆 timantti💎 piirakka🥧 laukku🧳 pullo🍾 laatikko📦 paita👕 '+
 'leipa🥪 kolikko🪙💰💶 onki🎣 kengat🥾👟 kello🔔 nuotio🔥 kuusi🌲 koivu🌳 noppa🎲 kirje✉📧📩 fanikirje💌 ovi🚪 haitari🪗 discopallo🪩 kassi🛍 juna🚆🚂🚉 lautta⛴🚢🛳 palmu🌴🏝 vuori🏔⛰🗻 taimi🌱').split(' ');
const PX_EMI={};PX_EMO.forEach((s,i)=>{for(const c of s.replace(/^[a-z]+/,''))PX_EMI[c]=i});
// Merkinnät, valikkolistat ja svg ohitetaan. Yhdistelmäemojit (👩‍🎤) jäävät ennalleen.
const PX_ERE=new RegExp('<(option|textarea|svg|style)\\b[\\s\\S]*?</\\1>|<[a-zA-Z/!](?:"[^"]*"|\'[^\']*\'|[^\'">])*>|.\\uFE0F?(?:\\u200D.\\uFE0F?)+|('+Object.keys(PX_EMI).join('|')+')\\uFE0F?','gu');
function pxEm(i){return'<i class="em" aria-hidden="true" style="background-position:'+(i%10/9*100).toFixed(2)+'% '+(Math.floor(i/10)/(Math.ceil(PX_EMO.length/10)-1)*100).toFixed(2)+'%"></i>'}
function pxEmo(h){return asImg('emo')?String(h).replace(PX_ERE,(m,t,e)=>e?pxEm(PX_EMI[e]):m):h}
