import {clamp, hash, landingCut, landingProgress} from './swallow';
import {glyphAt as char,glyphWidth as unit,glyphHeight as line} from './glyph-grid';
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

const ink = '#161716';
function layer(el:HTMLElement,className:string){
  const canvas=document.createElement('canvas');
  canvas.className=className;canvas.setAttribute('aria-hidden','true');el.prepend(canvas);
  return {el,canvas,ctx:canvas.getContext('2d')};
}
const home=document.querySelector<HTMLElement>('[data-scroll-engulf]');
const scene=home?.querySelector<HTMLElement>('[data-arrival-scene]');
const hero=scene?.querySelector<HTMLElement>('.landing');
const intro=document.querySelector<HTMLElement>('[data-arrival-method]');
const darkArea=document.querySelector<HTMLElement>('[data-glyph-field]');
const canPin=matchMedia('(min-height:541px) and (prefers-reduced-motion: no-preference)');
const swallow=scene ? layer(scene,'landing-engulf') : undefined;
if(swallow?.ctx)home!.classList.add('engulf-ready');
home?.querySelector<HTMLAnchorElement>('[data-skip-wipe]')?.addEventListener('click',event=>{
  if(!home||!scene||!canPin.matches||!swallow?.ctx||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
  event.preventDefault();
  const endOfWipe=window.scrollY+home.getBoundingClientRect().top+home.offsetHeight-scene.offsetHeight;
  window.scrollTo({top:Math.ceil(endOfWipe),behavior:'instant'});
  history.pushState(history.state,'','#process');
  drawLanding();
  intro?.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});
});
const fieldEl=document.querySelector<HTMLElement>('[data-glyph-field]');
const field=fieldEl&&layer(fieldEl,'signal-glyphs');
const pulses:{x:number,y:number,t:number}[]=[];
const seams=[...document.querySelectorAll<HTMLElement>('[data-section-seam]')].map(el=>layer(el,'seam-canvas'));
function setup(canvas:HTMLCanvasElement,ctx:CanvasRenderingContext2D,width:number,height:number){
  const dpr=Math.min(2,devicePixelRatio||1);
  if(canvas.width!==Math.ceil(width*dpr)||canvas.height!==Math.ceil(height*dpr)){
    canvas.width=Math.ceil(width*dpr);canvas.height=Math.ceil(height*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  ctx.font='11px ui-monospace,monospace';ctx.textBaseline='top';
}
const glyphSheet=document.createElement('canvas'),sheetCtx=glyphSheet.getContext('2d');
type Row={cut:number[];letters:string[];noise:number[]};
let rows:Row[]=[],lastWidth=0,lastHeight=0,lastDpr=0,lastP=-1;
function rebuildTexture(width:number,height:number){
  if(!sheetCtx)return;
  setup(glyphSheet,sheetCtx,width,height);
  sheetCtx.fillStyle=ink;sheetCtx.fillRect(0,0,width,height);
  rows=Array.from({length:Math.ceil(height/line)},(_,y)=>{
    const row:Row={cut:[],letters:[],noise:[]};
    for(let x=0;x<Math.ceil(width/unit);x++){
      const h=hash(x,y);
      row.cut.push(landingCut(x*unit/width,y*line/height));row.noise.push(h);row.letters.push(char(x,y));
      sheetCtx.fillStyle='rgba(229,234,222,'+(.095+h*.145)+')';
      sheetCtx.fillText(row.letters[x],x*unit,y*line);
    }
    return row;
  });
}
function drawLanding(){
  if(!swallow?.ctx||!hero||!intro||!home||!scene)return;
  const {canvas,ctx}=swallow;
  if(!canPin.matches){canvas.hidden=true;hero.inert=false;intro.inert=false;lastP=-1;return;}
  const outer=home.getBoundingClientRect(),r=scene.getBoundingClientRect();
  const p=landingProgress(-outer.top,outer.height-r.height);
  const visible=clamp((p-.72)/.23);
  home.dataset.engulfProgress=p.toFixed(4);
  const opacity=visible.toFixed(3);
  if(intro.style.getPropertyValue('--method-in')!==opacity)intro.style.setProperty('--method-in',opacity);
  const visibility=visible>0?'visible':'hidden';
  if(intro.style.getPropertyValue('--method-visible')!==visibility)intro.style.setProperty('--method-visible',visibility);
  const overlap=Math.max(0,Math.round(r.height)-85)+'px';
  if(darkArea?.style.getPropertyValue('--method-overlap')!==overlap)darkArea?.style.setProperty('--method-overlap',overlap);
  hero.inert=p>=.96;intro.inert=visible<.55;
  if(r.bottom<=0||r.top>=innerHeight)return;
  const width=Math.ceil(r.width),height=Math.ceil(r.height),dpr=Math.min(2,devicePixelRatio||1);
  if(!width||!height)return;
  if(width!==lastWidth||height!==lastHeight||dpr!==lastDpr){
    lastWidth=width;lastHeight=height;lastDpr=dpr;lastP=-1;
    rebuildTexture(width,height);
  }
  if(p===lastP)return;
  lastP=p;
  canvas.hidden=p<.035;
  if(canvas.hidden)return;
  setup(canvas,ctx,width,height);
  if(p>=.995){ctx.drawImage(glyphSheet,0,0,width,height);return;}
  // Clip a cached texture by runs of adjacent cells, rather than
  // reshaping and repainting every background glyph during the scroll.
  ctx.save();ctx.beginPath();
  rows.forEach((row,y)=>{
    let run=-1;
    for(let x=0;x<=row.cut.length;x++){
      if(x<row.cut.length&&row.cut[x]<=p){if(run<0)run=x;}
      else if(run>=0){ctx.rect(run*unit,y*line,(x-run)*unit,line);run=-1;}
    }
  });
  ctx.clip();ctx.drawImage(glyphSheet,0,0,width,height);ctx.restore();
  rows.forEach((row,y)=>row.cut.forEach((cut,x)=>{
    const d=p-cut;
    if(d<=-.048||d>.032||row.noise[x]<.71)return;
    ctx.fillStyle=d>=0?'#e8e8dd7d':'#20211f79';
    ctx.fillText(row.letters[x],x*unit,y*line);
  }));
}
let frame=0;
const queue=()=>{if(!frame)frame=requestAnimationFrame(draw);};
function draw(now:number){
  frame=0;drawLanding();
  let active=false;
  if(field&&field.ctx){
    const {el,canvas,ctx}=field;
    const r=el.getBoundingClientRect();
    if(r.bottom>0&&r.top<innerHeight){
      const start=Math.max(0,Math.floor(-r.top/line)*line);
      const height=Math.min(Math.ceil(r.height)-start,innerHeight+line*2);
      const width=Math.ceil(r.width);
      if(height>=1&&width>=1){
        canvas.style.width=width+'px';canvas.style.height=height+'px';canvas.style.transform='translateY('+start+'px)';canvas.style.setProperty('--glyph-start',start+'px');
        setup(canvas,ctx,width,height);
        while(pulses.length&&now-pulses[0].t>1050)pulses.shift();
        active=motion.matches&&pulses.length>0;
        for(let yy=0;yy<height;yy+=line)for(let xx=0;xx<width;xx+=unit){
          const x=xx/unit,y=(start+yy)/line,h=hash(x,y);
          const contour=Math.sin(xx*.008+(start+yy)*.011)*Math.sin(xx*.014-(start+yy)*.008);
          let alpha=.095+h*.145+Math.max(0,contour-.16)*.065;
          if(active)for(const p of pulses){
            const age=Math.max(0,now-p.t),dist=Math.hypot(xx-p.x,start+yy-p.y);
            const wave=Math.exp(-((dist-age*.39)**2)/(2*15**2))*(1-age/1050);
            const wake=Math.exp(-((dist-age*.39+29)**2)/(2*27**2))*(1-age/1050)*.22;
            alpha+=1.28*wave+wake;
          }
          ctx.fillStyle='rgba(229,234,222,'+Math.min(.98,alpha)+')';
          ctx.fillText(char(x,y),xx,yy);
        }
      }
    }
  }
  for(const {el,canvas,ctx} of seams){
    if(!ctx)continue;
    const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||!r.height)continue;
    const w=Math.ceil(r.width),h=Math.ceil(r.height);
    setup(canvas,ctx,w,h);
    const progress=motion.matches?clamp((innerHeight-r.top)/(innerHeight+h)):.5;
    for(let x=0;x*unit<w;x++){
      const bank=Math.sin(x*.035+2)*.13+Math.sin(x*.12+1)*.065;
      const step=(hash(x>>2,10)-.5)*.17+(hash(x,20)-.5)*.075;
      const islands=Math.sin(x*.078+progress*4+1)*.05;
      const boundary=(.50+bank+step+islands+(.5-progress)*.45)*h;
      for(let y=0;y*line<h;y++){
        const yy=y*line,d=h-yy-line-boundary,f=hash(x,y);
        const dark=d>=0 || d>-26&&f>.83+Math.abs(d)/190;
        if(dark){ctx.fillStyle=ink;ctx.fillRect(x*unit,yy,unit,line);}
        if(dark||d>-34&&f>.82){
          const alpha=Math.min(.80,.16+f*.15+(Math.abs(d)<21?.25:0));
          ctx.fillStyle=dark?'rgba(240,238,227,'+alpha+')':'rgba(22,23,22,'+alpha+')';
          ctx.fillText(char(x,y),x*unit,yy);
        }
      }
    }
    el.classList.add('seam-ready');
  }
  // Only an explicit tap can schedule animation without fresh scroll input.
  if(active&&!document.hidden)queue();
}
fieldEl?.addEventListener('pointerdown',e=>{
  if(!motion.matches||!(e.target instanceof Element)||e.target.closest('a,button,video,iframe,input,select,textarea,summary,[data-no-ripple]'))return;
  const r=fieldEl.getBoundingClientRect();pulses.push({x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()});if(pulses.length>4)pulses.shift();queue();
});
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('pageshow',queue);
document.addEventListener('visibilitychange',queue);motion.addEventListener('change',queue);canPin.addEventListener('change',queue);queue();
