import assert from 'node:assert/strict';
import { landingCut, landingProgress } from '../src/runtime/swallow.ts';
const coverage=progress => {
  let covered=0;
  for(let y=0;y<90;y++)for(let x=0;x<113;x++)
    if(landingCut(x/112,y/89)<=progress)covered++;
  return covered;
};
const cells=90*113;
assert.equal(landingProgress(-20,450),0);
assert.equal(landingProgress(900,450),1);
const sweep=[.12,.3,.5,.7,.92].map(coverage);
assert(sweep.every((count,i)=>count>0&&count<cells&&(!i||count>sweep[i-1])));
assert.equal(coverage(.5),sweep[2]);
assert.equal(landingProgress(125,250),landingProgress(250,500));
const recorded=landingProgress(261,450);
assert.equal(coverage(recorded),coverage(landingProgress(261,450)));
console.log('PASS: normalized, reversible and deterministic scroll geometry; partial and full coverage.');
