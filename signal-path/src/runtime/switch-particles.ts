const W=700,H=520, CELL=5, RASTER=2;
type Chip={x:number;y:number;seed:number};
type Burst={start:number;dx:number;dy:number;span:number};
type Source={x:number;y:number;radius:number;strength:number};

const hash=(n:number)=>{const v=Math.sin(n*69.921+8.43)*43758.5453;return v-Math.floor(v);};
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(v,max));

export function mountSwitchParticles(host:HTMLElement){
  const img=host.querySelector('img');
  const canvas=host.querySelector<HTMLCanvasElement>('[data-switch-particles]');
  if(!img||!canvas)return;
  const out=canvas.getContext('2d');
  if(!out)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const atlas=document.createElement('canvas');
  atlas.width=canvas.width=W*RASTER;atlas.height=canvas.height=H*RASTER;
  const sample=atlas.getContext('2d',{willReadFrequently:true});
  if(!sample)return;
  const chips=new Map<number,Chip>();
  const moving=new Map<Chip,Burst>();
  let ready=false,frame=0,pending:Source|undefined,previous:Source|undefined;
  let enabled=true;
  const reset=()=>{
    if(frame)cancelAnimationFrame(frame);
    frame=0;pending=undefined;previous=undefined;moving.clear();
    canvas.hidden=true;delete host.dataset.particles;
  };
  const prepare=()=>{
    if(ready||!img.complete||!img.naturalWidth||reduced.matches)return;
    try{
      sample.drawImage(img,0,0,atlas.width,atlas.height);
      const {data}=sample.getImageData(0,0,atlas.width,atlas.height);
      for(let y=0;y<H;y+=CELL)for(let x=0;x<W;x+=CELL){
        const cell=offset(x,y),seed=hash(cell);
        const i=((y+2)*RASTER*atlas.width+(x+2)*RASTER)*4;
        // Opaque switch faces only. Leave guide lines, labels and the grid alone.
        if(data[i+3]>227&&seed>.28)chips.set(cell,{x,y,seed});
      }
      ready=chips.size>0;
    }catch{ /* Keep the image intact if pixels are inaccessible. */ }
  };
  function offset(x:number,y:number){return Math.floor(y/CELL)*(W/CELL)+Math.floor(x/CELL);}
  function kick(source:Source,time:number){
    const {x,y,radius,strength}=source;
    for(let row=Math.max(0,Math.floor((y-radius)/CELL))*CELL;row<Math.min(H,y+radius);row+=CELL){
      for(let col=Math.max(0,Math.floor((x-radius)/CELL))*CELL;col<Math.min(W,x+radius);col+=CELL){
        const chip=chips.get(offset(col,row));
        if(!chip||moving.has(chip))continue;
        const dx=col+CELL/2-x,dy=row+CELL/2-y,d=Math.hypot(dx,dy);
        if(d>radius)continue;
        const falloff=1-d/radius, a=Math.atan2(dy,dx)+(chip.seed-.5)*1.2;
        const distance=(8+chip.seed*40)*Math.pow(falloff,.58)*strength;
        moving.set(chip,{start:time,dx:Math.cos(a)*distance,dy:Math.sin(a)*distance-8*falloff,span:490+chip.seed*300});
      }
    }
  }
  const render=(now:number)=>{
    frame=0;
    if(!enabled||reduced.matches){reset();return;}
    if(pending){kick(pending,now);pending=undefined;}
    for(const [chip,b] of moving)if(now-b.start>=b.span)moving.delete(chip);
    if(!moving.size){canvas.hidden=true;delete host.dataset.particles;return;}
    out.clearRect(0,0,canvas.width,canvas.height);
    out.drawImage(atlas,0,0);
    for(const [{x,y},b] of moving){
      const t=(now-b.start)/b.span;
      if(t>.025)out.clearRect(x*RASTER,y*RASTER,CELL*RASTER,CELL*RASTER);
    }
    for(const [{x,y,seed},b] of moving){
      const t=(now-b.start)/b.span;
      if(t<=.025)continue;
      const trail=Math.min(1,(t-.025)*8)*Math.pow(1-t,1.27);
      const size=CELL*(1-.48*Math.sin(Math.PI*t)*(seed+.3))*RASTER;
      const px=(x+CELL/2+b.dx*trail)*RASTER,py=(y+CELL/2+b.dy*trail)*RASTER;
      out.globalAlpha=1-.35*Math.sin(Math.PI*t);
      out.drawImage(atlas,x*RASTER,y*RASTER,CELL*RASTER,CELL*RASTER,px-size/2,py-size/2,size,size);
    }
    out.globalAlpha=1;
    canvas.hidden=false;host.dataset.particles=String(moving.size);
    frame=requestAnimationFrame(render);
  };
  const point=(event:PointerEvent,strength:number)=>{
    if(!enabled||reduced.matches)return;
    const rect=host.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const scale=W/rect.width;
    const next={x:(event.clientX-rect.left)*scale,y:(event.clientY-rect.top)*H/rect.height,
      radius:clamp((strength>1?65:49)*scale,65,132),strength};
    if(strength===1&&previous&&Math.hypot(next.x-previous.x,next.y-previous.y)<9)return;
    prepare();if(!ready)return;
    previous=next;pending=next;
    if(!frame)frame=requestAnimationFrame(render);
  };
  host.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')point(e,1);},{passive:true});
  host.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)point(e,1.33);},{passive:true});
  host.addEventListener('pointerleave',()=>{previous=undefined;},{passive:true});
  reduced.addEventListener('change',reset);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    enabled=entry.isIntersecting;if(!enabled)reset();
  }).observe(host);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
}
