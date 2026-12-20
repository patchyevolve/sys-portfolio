import {clamp,hash} from './swallow';
import {glyphAt,glyphWidth as dx,glyphHeight as dy} from './glyph-grid';

const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const targets=[...document.querySelectorAll<HTMLElement>('[data-mosaic]')];
if(targets.length)mount();

function mount(){
  const fields=targets.map((el,index)=>{
    const canvas=document.createElement('canvas');
    const base=document.createElement('canvas');
    canvas.className='ambient-glyphs';canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d'),layer=base.getContext('2d');
    if(!ctx||!layer)return null;
    el.append(canvas);
    return {el,canvas,ctx,base,layer,index,key:'',spark:[] as {x:number;y:number;phase:number;period:number;weight:number;glyph:string}[]};
  }).filter(x=>x!==null);
  let frame=0,timer=0;
  const queue=()=>{if(!frame)frame=requestAnimationFrame(draw);};
  function draw(now:number){
    frame=0;clearTimeout(timer);
    if(document.hidden)return;
    let alive=false;
    for(const f of fields){
      const {el,canvas,ctx,base,layer,index}=f;
      const rect=el.getBoundingClientRect();
      if(rect.bottom<=0||rect.top>=innerHeight||rect.width<1)continue;
      const mode=el.dataset.mosaic;
      const dark=mode==='dark';
      const start=Math.max(0,Math.floor(-rect.top/dy)*dy);
      const w=Math.ceil(rect.width),h=Math.min(Math.ceil(rect.height)-start,innerHeight+dy*2);
      if(h<1)continue;
      const dpr=Math.min(1.5,devicePixelRatio||1);
      const key=[w,h,start,dpr].join(':');
      if(key!==f.key){
        f.key=key;f.spark=[];
        canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
        canvas.style.width=w+'px';canvas.style.height=h+'px';canvas.style.transform='translateY('+start+'px)';canvas.style.setProperty('--glyph-start',start+'px');
        ctx.setTransform(dpr,0,0,dpr,0,0);ctx.font='11px ui-monospace,monospace';ctx.textBaseline='top';
        if(!dark){
          base.width=canvas.width;base.height=canvas.height;
          layer.setTransform(dpr,0,0,dpr,0,0);layer.font=ctx.font;layer.textBaseline='top';
        }
        for(let y=0;y<h;y+=dy)for(let x=0;x<w;x+=dx){
          const col=x/dx,row=(start+y)/dy;
          const noise=hash(col,row,index+17),u=x/w,v=(start+y)/rect.height;
          const edge=Math.max(1-clamp(u*4.8),1-clamp((1-u)*5));
          const halo=Math.exp(-((u-.29)**2/.12 +(v-.59)**2/.17));
          // The copy side is intentionally quieter than the switch side.
          const weight=dark?1:mode==='landing'?.16+.84*halo:.07+.72*edge;
          const glyph=glyphAt(col,row);
          if(!dark){
            layer.globalAlpha=(.038+noise*.12)*weight;
            layer.fillStyle='#355746';
            layer.fillText(glyph,x,y);
          }
          if(noise>.975&&weight>.25){
            f.spark.push({x,y,weight,glyph,phase:hash(col,row,55)*8,period:3.1+hash(col,row,48)*6.7});
          }
        }
        layer.globalAlpha=1;
      }
      if(reduce.matches&&dark){ctx.clearRect(0,0,w,h);continue;}
      ctx.clearRect(0,0,w,h);
      if(!dark)ctx.drawImage(base,0,0,w,h);
      if(reduce.matches)continue;
      ctx.fillStyle=dark?'#c0f5d5':'#315c45';
      let count=0;
      for(const sp of f.spark){
        const t=((now*.001+sp.phase)%sp.period)/sp.period;
        if(t>.32)continue;
        const envelope=Math.sin(Math.PI*t/.32)**2;
        if(envelope<.018)continue;
        ctx.globalAlpha=envelope*sp.weight*(dark?.49:.36);
        ctx.fillText(sp.glyph,sp.x,sp.y);
        count++;
      }
      ctx.globalAlpha=1;
      canvas.dataset.lit=String(count);
      alive=true;
    }
    // The scroll-driven breaker has its own clock. Only this backdrop can breathe at rest.
    if(alive)timer=window.setTimeout(queue,78);
  }
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue,{passive:true});
  addEventListener('pageshow',queue);
  document.addEventListener('visibilitychange',queue);
  reduce.addEventListener('change',queue);
  queue();
}
