import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {projects} from '../src/content/projects.ts';
const seen=new Set(),allow=new Set(['network-switch.svg']);
for(const p of projects){
 assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) && !seen.has(p.slug),p.slug);
 seen.add(p.slug);
 assert(p.title && p.summary && p.description && p.evidenceNote && p.tags.length);
 const ids=new Set(p.workflow.steps.map(s=>s.id));
 assert(ids.size===p.workflow.steps.length && ids.size);
 for(const e of p.workflow.edges)assert(ids.has(e.from)&&ids.has(e.to));
 if(p.source){
  const link=new URL(p.source.href);
  assert(link.protocol==='https:' && link.hostname==='github.com' && link.pathname.split('/').length===3 && !link.username&&!link.password,p.source.href);
 }
 if(p.slug==='network-fundamentals-lab') assert(!p.source);
}
for(const f of readdirSync('public/media',{recursive:true,withFileTypes:true})){
 if(!f.isFile())continue;
 const rel=f.parentPath.replace(/^public\/media\/?/,'');
 const name=(rel?rel+'/':'')+f.name;
 assert(allow.has(name),'Unlisted media file: '+name);
}
assert(seen.size===12);
console.log('PASS catalog references and explicit media allowlist: '+seen.size+' entries.');
