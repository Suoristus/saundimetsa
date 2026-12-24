// Kartan löytökuvakkeet: maalattu puukiekko, jonka sisällä on kerättävän asian oma kuva.
// Kaikki on SVG:tä, joten kuva pysyy terävänä puhelimessakin. Piirtoalue 40 × 48, kärki alhaalla.
const leaf=(x,y,r,c)=>`<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C-5-2-6-8-2.6-9 -.8-9.4 0-8 0-7 0-8 .8-9.4 2.6-9 6-8 5-2 0 0Z" fill="${c}"/>`;
const ball=(x,y,r,c,s='#fff')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x-r*.32}" cy="${y-r*.36}" r="${r*.26}" fill="${s}" opacity=".75"/>`;
const art={
 // Ketunleipä: kolme sydänlehteä ja valkoinen kukka
 woodsorrel:`<path d="M20 30Q19 25 20 21" stroke="#3f8a3a" stroke-width="1.8" fill="none"/>${leaf(20,21,0,'#5cc04a')}${leaf(20,21,118,'#48a83c')}${leaf(20,21,-118,'#7ad860')}<g fill="#fff">${[0,72,144,216,288].map(a=>`<ellipse cx="26.5" cy="10.6" rx="1.5" ry="2.7" transform="rotate(${a} 26.5 13)"/>`).join('')}</g><circle cx="26.5" cy="13" r="1.4" fill="#ffc83a"/>`,
 blueberry:`${leaf(20,16,-52,'#5cb04a')}${leaf(21,16,48,'#7acc5a')}${ball(15.6,21.4,5,'#3f58c8','#c8d8ff')}${ball(24.6,20.6,5,'#4a68dc','#c8d8ff')}${ball(20.2,25.4,5.2,'#34489e','#b8c8ff')}<path d="M18.4 24.6l1.8-1 1.8 1-.6 1.8h-2.4z" fill="#1f2c6a"/>`,
 lingonberry:`${leaf(20,15,-60,'#3f9a48')}${leaf(21,15,55,'#58b85a')}<path d="M20 12v8M20 14l-5 6M20 14l5 6" stroke="#5a7a34" stroke-width="1.3" fill="none"/>${ball(14.6,21.8,4.4,'#e0353a')}${ball(25.4,21.8,4.4,'#ee4a48')}${ball(20,25.8,4.8,'#c82430')}`,
 // Suppilovahvero
 chanterelle:`<path d="M10.5 14.5Q20 9 29.5 14.5 28 19 23.5 21.5L22.6 29.5Q20 31 17.4 29.5L16.5 21.5Q12 19 10.5 14.5Z" fill="#d89034"/><path d="M10.5 14.5Q20 19.5 29.5 14.5 20 9 10.5 14.5Z" fill="#8a5424"/><path d="M17.8 28.5L14.4 18M20 29V18.6M22.2 28.5L25.6 18" stroke="#f8d078" stroke-width="1.1" fill="none"/>`,
 pinecone:`<path d="M20 9.5C27 13 28 23 20 30.500 12 23 13 13 20 9.5Z" fill="#8a5a34"/>${[[20,13],[16.800,16.500],[23.200,16.500],[20,19.500],[16.200,22.500],[23.800,22.500],[20,26]].map(([x,y])=>`<path d="M${x-3} ${y}Q${x} ${y+4.500} ${x+3} ${y}Q${x} ${y-2} ${x-3} ${y}Z" fill="#c08a54"/>`).join('')}<path d="M15 14q5-6 10 0-5-2-10 0Z" fill="#eaf6ff"/>`,
 bottle:`<g transform="rotate(18 20 20)"><path d="M18 8.500h4v5.500q3.200 2 3.200 5.500v9.500q0 2-2 2h-6.400q-2 0-2-2v-9.500q0-3.500 3.200-5.500Z" fill="#3fae5a"/><rect x="17.500" y="7.500" width="5" height="2.600" rx=".8" fill="#ffc83a"/><rect x="14.800" y="20" width="10.400" height="6" fill="#fff4d8"/><path d="M17 21.700h6M17 24h4" stroke="#e0503c" stroke-width="1.100"/><path d="M17 17v2" stroke="#c8f8d0" stroke-width="1.400" stroke-linecap="round"/></g>`,
 // Äänityspaikka: mikrofoni, josta karkaa nuotti
 rec:`<rect x="13.500" y="9.500" width="9" height="13" rx="4.500" fill="#4a3a78"/><path d="M15 13h6M15 16h6M15 19h6" stroke="#b8a0f0" stroke-width="1.200"/><path d="M11 18q0 7 7 7t7-7M18 25v4M14.500 29.500h7" stroke="#4a3a78" stroke-width="1.900" fill="none" stroke-linecap="round"/><path d="M26.500 16.500V9.500l4 1.300" stroke="#ff5fa8" stroke-width="1.700" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25.100" cy="16.700" r="1.900" fill="#ff5fa8"/>`,
 post:`<rect x="10" y="13" width="20" height="14" rx="2" fill="#fffaf0" stroke="#c8543a" stroke-width="1.300"/><path d="M10.800 14.200L20 21.500l9.200-7.300" stroke="#c8543a" stroke-width="1.500" fill="none" stroke-linejoin="round"/><path d="M20 24.800q-3.600-2.400-1.900-4.100 1.200-.9 1.900.4.700-1.300 1.900-.4 1.700 1.700-1.900 4.100Z" fill="#ff5f8a"/>`,
 sign:`<path d="M19 10h2.200v20.500H19Z" fill="#7a5236"/><path d="M11 11.500h14.500l4 3-4 3H11Z" fill="#e0a04c" stroke="#7a5236" stroke-width="1"/><path d="M29 19.500H15.500l-4 2.700 4 2.700H29Z" fill="#f0c070" stroke="#7a5236" stroke-width="1"/><path d="M14 14.500h8M18 22.200h8" stroke="#7a5236" stroke-width="1.200"/>`,
 rest:`<path d="M9.500 27L20 11l10.500 16Z" fill="#e8743c"/><path d="M16 27l4-9 4 9Z" fill="#4a2a3a"/><path d="M8.500 27.800h23" stroke="#7a5236" stroke-width="2" stroke-linecap="round"/><path d="M20 27q-2.400-1.900 0-5 2.400 3.100 0 5Z" fill="#ffd84a"/>`,
 // Muu löytö: hehkuva sieni ja tähti
 find:`<path d="M10.500 20.500Q11 11 20 11t9.500 9.500Q20 24 10.500 20.500Z" fill="#a04ae0"/><path d="M17 21.700h6l.8 7q-3.800 2-7.600 0Z" fill="#f0c890"/>${[[15,17,1.900],[21,14.500,2.100],[25.500,18.500,1.700]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#8af0d0"/>`).join('')}<path d="M29.500 7.500l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1Z" fill="#ffc83a"/>`
};
// Reunan väri kertoo lajin jo kaukaa: vihreä keruu, sininen pullo, violetti ääni, oranssi posti ja kyltti.
const rim={forage:['#8ade5a','#2f7a3c'],bottle:['#6ad8e8','#1f6a8a'],rec:['#c89aff','#5a34a8'],post:['#ffb06a','#c0482c'],sign:['#ffd07a','#a8682a'],rest:['#ffb06a','#a84a2a'],find:['#ff9ad8','#7a2f9a']};
// Sillanpään torin paikat (js/sisa.js: SP_OX)
const spots={tori_a:'🍺',tori_b:'🛋️',tori_karry:'🛒',tori_korit:'📦',tori_tuli:'🔥',tori_pullo:'♻️',tori_tolppa:'📰',tori_taulu:'🗞️',k85_tupa:'☕',k85_reiska:'🍎',k85_vaja:'🐟',k85_lava:'💃',k85_kyykka:'🪵',k85_pelto:'🌱',k85_taulu:'📌'};
export const pinKind=p=>p.kind==='bottle'?'bottle':p.kind==='forage'?'forage':p.type in rim?p.type:'find';
export function pinArt(p){
 const kind=pinKind(p),[light,dark]=rim[kind],picture=spots[p.id]?`<text x="20" y="26" font-size="17" text-anchor="middle">${spots[p.id]}</text>`:art[p.modelId]||art[kind]||art.woodsorrel;
 return `<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 47.500 13.500 35A17.500 17.500 0 1 1 26.500 35Z" fill="${dark}"/><circle cx="20" cy="19" r="16.200" fill="${light}"/><circle cx="20" cy="19.300" r="13.900" fill="#fff6dc"/><path d="M6.800 15A13.900 13.900 0 0 1 33.200 15 16 13 0 0 0 6.800 15Z" fill="#fff" opacity=".8"/>${picture}</svg>`;
}
