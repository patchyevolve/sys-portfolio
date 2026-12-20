type Trail = {slug:string;delta:number;viewport:number;at:number;fromCard:boolean};
const returnKey='signal-path/return-v2';
const routeKey='signal-path/curtain-v2';
const explicitKey='signal-path/explicit-v2';
const slug=document.body.dataset.project;
const root=document.documentElement;
const routePattern=/^\/work\/([a-z0-9]+(?:-[a-z0-9]+)*)\/$/;
const timing=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function read(key:string){try{return sessionStorage.getItem(key);}catch{return null;}}
function write(key:string,val:string){try{sessionStorage.setItem(key,val);}catch{}}
function remove(key:string){try{sessionStorage.removeItem(key);}catch{}}
function trail():Trail|null{
  try{
    const t=JSON.parse(read(returnKey)||'null') as Trail|null;
    return t && routePattern.test('/work/'+t.slug+'/') && [t.at,t.delta,t.viewport].every(Number.isFinite)
      && Date.now()-t.at>=0 && Date.now()-t.at<30*60_000?t:null;
  }catch{return null;}
}
function restoreFocus(persisted=false){
  if(slug)return;
  const t=trail();
  const explicit=location.hash==='#work'&&read(explicitKey)==='1';
  if(!t||(!explicit&&!persisted&&timing?.type!=='back_forward'))return;
  remove(explicitKey);remove(returnKey);
  const card=document.getElementById('work-'+t.slug);
  const focus=card??document.getElementById('work-title');
  if(!focus)return;
  if(explicit&&t.fromCard&&card&&Math.abs(t.viewport-innerWidth)<36){
    scrollTo({top:Math.max(0,scrollY+card.getBoundingClientRect().top-t.delta),behavior:'instant'});
  }
  const rect=focus.getBoundingClientRect();
  if(rect.top<70||rect.top>=innerHeight-42)focus.scrollIntoView({block:'center',behavior:'instant'});
  focus.focus({preventScroll:true});
}
function target(a:HTMLAnchorElement){
  if((a.target&&a.target!=='_self')||a.hasAttribute('download')||a.origin!==location.origin)return null;
  const m=routePattern.exec(a.pathname);
  if(!slug&&location.pathname==='/'&&m&&!a.hash)return {kind:'project' as const,slug:m[1]};
  if(slug&&a.pathname==='/'&&a.hasAttribute('data-all-projects'))return {kind:'catalog' as const,slug};
  return null;
}
const warmed=new Set<string>();
function warm(a:HTMLAnchorElement){
  if(!target(a)||warmed.has(a.pathname)||warmed.size>=4)return;
  warmed.add(a.pathname);
  const l=document.createElement('link');l.rel='prefetch';l.href=a.pathname;document.head.append(l);
}
document.addEventListener('focusin',event=>{
  const a=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href]'):null;
  if(a)warm(a);
});
document.addEventListener('pointerdown',event=>{
  const a=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href]'):null;
  if(event.button===0&&a)warm(a);
},{passive:true});
let leaving=false,afterOut=0,afterIn=0;
function clearCurtain(){
  window.clearTimeout(afterOut);window.clearTimeout(afterIn);
  delete root.dataset.routeOut;delete root.dataset.routeArrival;delete root.dataset.routePlay;
  leaving=false;
}
document.addEventListener('click',event=>{
  if(!(event instanceof MouseEvent)||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!(event.target instanceof Element))return;
  const a=event.target.closest<HTMLAnchorElement>('a[href]');
  if(!a)return;
  const to=target(a);
  if(!to)return;
  event.preventDefault();
  event.stopPropagation();
  if(leaving)return;
  leaving=true;
  if(to.kind==='project'){
    write(returnKey,JSON.stringify({slug:to.slug,delta:a.getBoundingClientRect().top,viewport:innerWidth,
      at:Date.now(),fromCard:a.hasAttribute('data-project-card')} satisfies Trail));
    remove(explicitKey);
  }else if(trail()?.slug===slug){
    write(explicitKey,'1');
  }
  warm(a);
  const href=a.href;
  delete root.dataset.routeArrival;delete root.dataset.routePlay;
  root.dataset.routeOut=to.kind;
  let moved=false;
  const move=()=>{
    if(moved)return;moved=true;window.clearTimeout(afterOut);root.removeEventListener('animationend',finish);
    write(routeKey,JSON.stringify({kind:to.kind,path:a.pathname,hash:a.hash,at:Date.now()}));
    location.assign(href);
  };
  const finish=(e:AnimationEvent)=>{if(e.target===root&&e.pseudoElement==='::after'&&e.animationName.startsWith('route-out-'))move();};
  root.addEventListener('animationend',finish);
  afterOut=window.setTimeout(move,reduced.matches?160:395);
},true);
addEventListener('pagehide',()=>{window.clearTimeout(afterOut);window.clearTimeout(afterIn);});
addEventListener('pageshow',e=>{
  if(e.persisted){clearCurtain();restoreFocus(true);}
});
if(root.dataset.routeArrival){
  // The inline head set cover before paint. Restore the target scroll before uncovering.
  requestAnimationFrame(()=>{
    restoreFocus();
    root.dataset.routePlay='1';
    afterIn=window.setTimeout(()=>{
      delete root.dataset.routeArrival;delete root.dataset.routePlay;
    },reduced.matches?170:450);
  });
}else if(!slug&&(timing?.type==='back_forward'||location.hash==='#work')){
  requestAnimationFrame(()=>restoreFocus());
}
