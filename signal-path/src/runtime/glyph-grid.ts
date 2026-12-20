import { hash } from './swallow';
export const glyphWidth=9,glyphHeight=13;
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@%?+*:.![]/<>;=~';
export const glyphAt=(x:number,y:number)=>alphabet[Math.floor(hash(x,y,2)*alphabet.length)];
