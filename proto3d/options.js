// Osoitteen valinnat: ?dev=1 testinapit ja mittari, ?quality=low tai high, ?mobile=1 mobiilinäkymä, ?sample=60 pitkä mittaus.
const q=new URLSearchParams(globalThis.location?.search);
export const options={get:k=>q.get(k)};
export const dev=q.get('dev')==='1';
