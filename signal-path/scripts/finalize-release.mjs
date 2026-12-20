import {readFileSync,writeFileSync} from 'node:fs';
import {projects} from '../src/content/projects.ts';

const prod=process.env.PUBLIC_SIGNAL_RELEASE==='1';
const origin='https://sysportfolio.netlify.app';
const headers=readFileSync('dist/_headers','utf8');
if(prod){
  writeFileSync('dist/_headers',headers.replace(/^  X-Robots-Tag:.*\r?\n/m,''));
  const urls=['/',...projects.map(p=>'/work/'+p.slug+'/')];
  writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(path=>'  <url><loc>'+origin+path+'</loc></url>').join('\n')+'\n</urlset>\n');
}
writeFileSync('dist/robots.txt',prod?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
