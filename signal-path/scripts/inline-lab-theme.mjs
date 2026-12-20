import fs from 'node:fs';
const folder=new URL('../public/lab-demos/',import.meta.url);
const css=fs.readFileSync(new URL('theme.css',folder),'utf8').trim();
for(const kind of ['allocator','digest','rt-kernel','stack-vm','lisp','c-web']){
  const file=new URL(kind+'.html',folder);
  const original=fs.readFileSync(file,'utf8');
  const revised=original
    .replace(/<html(?: [^>]*)?>/i,`<html lang="en" data-signal-demo="${kind}">`)
    .replace(/<link rel="stylesheet" href="\/lab-demos\/theme\.css">/g,'')
    .replace(/<style id="signal-lab-theme">[\s\S]*?<\/style>\s*/g,'')
    .replace("style-src 'self' 'unsafe-inline'","style-src 'unsafe-inline'")
    .replace(/<\/head>/i,`<style id="signal-lab-theme">\n${css}\n</style>\n</head>`);
  if(original!==revised)fs.writeFileSync(file,revised);
}
