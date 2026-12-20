import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {projects} from '../src/content/projects.ts';
const prod=process.env.PUBLIC_SIGNAL_RELEASE==='1';
const read=p=>readFileSync('dist/'+p,'utf8');
const htmlPaths=['index.html','404.html',...projects.map(p=>'work/'+p.slug+'/index.html')];
const pages=new Map(htmlPaths.map(path=>[path,read(path)]));
for(const [path,html] of pages){
  assert.equal(html.includes('noindex,nofollow,noarchive'),!prod||path==='404.html',path);
  assert.equal(html.includes('rel="canonical"'),prod&&path!=='404.html',path);
  assert(html.includes('name="description"'),path);
  for(const m of html.matchAll(/(?:href|src)="(\/[^"/][^"]*)"/g)){
    const target=m[1].split(/[?#]/)[0].slice(1);
    assert(existsSync('dist/'+target)||existsSync('dist/'+target+'/index.html'),path+' -> '+target);
  }
}
assert.equal(read('_headers').includes('X-Robots-Tag: noindex'),!prod);
assert.equal(existsSync('dist/sitemap.xml'),prod);
if(prod)assert.equal((read('sitemap.xml').match(/<loc>/g)||[]).length,13);
assert.equal(read('robots.txt').includes('Disallow: /'),!prod);
const aliases=read('_redirects').trim().split('\n');
assert.equal(aliases.length,6);
for (const line of aliases){
  const [from,to,status]=line.trim().split(/\s+/);
  assert(/^\/project\/[a-z0-9-]+\/preview\/$/.test(from));
  assert.equal(status,'301');
  assert(read(to.slice(1)).includes('data-signal-demo='));
}
const files=readdirSync('dist',{recursive:true}).map(String);
assert(!files.some(x=>x.startsWith('.openai')||x.endsWith('.mp4')||x.endsWith('.webm')||x.includes('.env')));
assert(![...pages.values()].some(x=>/\/home\/daksh\/|\/workspace\/scratch\/|ids_[a-f0-9]{40,}/.test(x)));
console.log('PASS: 14 pages, six legacy demo redirects, static links and '+(prod?'production':'preview')+' indexing policy.');
