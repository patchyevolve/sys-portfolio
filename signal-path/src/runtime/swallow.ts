export const clamp = (v:number)=>Math.max(0,Math.min(1,v));
export function hash(x:number,y:number,s=0){
  let n=Math.imul(x+124393,374761393)^Math.imul(y+18373,668265263)^Math.imul(s,1597334677);
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967296;
}
// Every breakpoint has the same normalized progress. A cell, once engulfed,
// stays engulfed while scrolling down and unpeels at the same point on return.
export function landingCut(x:number,y:number){
  const islandA=.077*Math.exp(-((y-.55)**2)/.018);
  const islandB=.063*Math.exp(-((y-.81)**2)/.011);
  const coarse=hash(Math.floor(x*27),Math.floor(y*22))-.5;
  const fine=hash(Math.floor(x*113),Math.floor(y*90))-.5;
  return clamp(.13+.78*x+.046*Math.sin(y*17+.5)+.024*Math.sin(y*41)
    - islandA-islandB + .083*coarse+.049*fine);
}
export function landingProgress(y:number,travel:number){
  return clamp(y/Math.max(1,travel));
}
