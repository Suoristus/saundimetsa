// Kylän mallit. Tunniste on sama kuin pelissä tai kansiossa assets/k73. Muut mallit tehdään koodista (trial.js: made).
export const houses='home siwa bar shop label job sauna party forest mohi lampi matka joro spuge kirkko jooga'.split(' ');
export const species=['spruce','pine','birch','broadleaf','deadpine'];
export const treeFiles=species.flatMap(id=>[id,id+'_2',id+'_winter']);
export const animals='moose fox hare squirrel hedgehog birds bear cow raven owl'.split(' ');
export const pickups='blueberry lingonberry chanterelle pinecone woodsorrel bottle'.split(' ');
// Pelin esine → malli
export const propIds={
 boulder:'boulder',car:'car',cow:'cow',deco_fence:'fence',fire:'fire',
 img65:'harvest_table',img66:'cable_reel',jbarrels:'jbarrels',jbench:'jbench',jrune:'jrune',jswing:'jswing',
 karhu:'bear',korppikivi:'boulder_2',kummakivi:'kummakivi',laavu:'laavu',lamp:'lamp',lights2:'light_string',
 mail:'mail',scare:'scare',sign:'sign',snowman:'snowman',stump:'stump',tent:'tent',tower:'tower',
 trafo:'trafo',uv_sienikeha:'uv_mushroom_ring',well:'well',xmas:'xmas_tree'
};
// Tiedostosta ladattavat mallit
export const files=['bar','shop','label','job','forest','matka','jooga',...treeFiles,...new Set(Object.values(propIds).filter(id=>!animals.includes(id)))];
