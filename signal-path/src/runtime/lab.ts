export const faces=['Live View','Source','Notes'] as const;
export const experiments=[
  {title:'Custom Memory Allocator',id:'allocator',url:'/lab-demos/allocator.html',summary:'Allocate and free blocks on a visual heap.',files:['memory-allocator/allocator.c','memory-allocator/allocator.h','memory-allocator/test_allocator.c'],try:'Allocate 32 and then 128 bytes. Compare the block map before and after freeing a block, then reset and try a different request order.',native:'The C files implement memory blocks and provide tests that exercise allocations and frees. The header defines the interface used by the test program.',boundary:'The browser demo updates its own heap map and counters; it does not call the C allocator.'},
  {title:'Cryptographic Primitives',id:'digest',url:'/lab-demos/digest.html',summary:'Hash your own text or encrypt and decrypt a toy message.',files:['crypto-primitives/aes.c','crypto-primitives/crypto.h','crypto-primitives/sha256.c'],try:'Type abc and run SHA-256. Next, encrypt a toy message and decrypt the result with the same demo key. Keep real secrets out of the preview.',native:'The original C files implement AES and SHA-256 and define their interfaces in crypto.h. Read them as project source, not as a production security recommendation.',boundary:'The old browser preview had toy routines under standard algorithm names. This version keeps the controls but uses the browser’s established AES-GCM and SHA-256 APIs instead. It does not execute the C implementation.'},
  {title:'Real-Time OS Kernel',id:'rt-kernel',url:'/lab-demos/rt-kernel.html',summary:'Start a live scheduler timeline and change the runnable task set.',files:['rtos-kernel/scheduler.c','rtos-kernel/rtos.h'],try:'Start the scheduler, add a task, then block a task and watch which task runs next. Stop it to inspect the timeline.',native:'The C scheduler and header describe the project’s tasks, states, and scheduling interfaces.',boundary:'The browser simulation models scheduling choices; its timer is not a hardware real-time or latency measurement.'},
  {title:'Stack-Based VM',id:'stack-vm',url:'/lab-demos/stack-vm.html',summary:'Single-step the VM and watch its program counter and operand stack.',files:['simple-vm/vm.c'],try:'Step through the sample program and watch what changes in the stack. Reset, then use Run to compare the final state.',native:'The C source defines instruction representation and the read/decode/execute loop for the VM.',boundary:'The original browser implementation runs a bundled program, not an uploaded native binary.'},
  {title:'Lisp Interpreter',id:'lisp',url:'/lab-demos/lisp.html',summary:'Type expressions into the original interactive REPL.',files:['lisp-interpreter/interpreter.c'],try:'Enter (+ 2 3), then call (help) to see what else the browser interpreter supports.',native:'The C interpreter reads expressions and evaluates supported forms through its own REPL.',boundary:'The browser terminal implements its own supported commands. Its behavior is not a claim of complete Lisp language support or native parity.'},
  {title:'C Web Server',id:'c-web',url:'/lab-demos/c-web.html',summary:'Drive sample requests and inspect the response sequence.',files:['web-server/server.c'],try:'Try Fetch Index, Post Data, and Fetch CSS. Compare request paths and outcomes in the log.',native:'The C application uses sockets to accept and respond to connections. The Source face shows the original native implementation.',boundary:'The original browser preview simulates the request/response paths locally; it does not open a socket or send real HTTP requests.'},
] as const;

const q=<T extends HTMLElement=HTMLElement>(root:HTMLElement,s:string)=>root.querySelector<T>(s)!;
const qa=<T extends HTMLElement=HTMLElement>(root:HTMLElement,s:string)=>Array.from(root.querySelectorAll<T>(s));
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrap=(n:number)=>(n+faces.length)%faces.length;
export function mountLab(root:HTMLElement) {
  if(root.dataset.labReady)return;
  const tabs=qa<HTMLButtonElement>(root,'[data-experiment]');
  const panes=qa(root,'[data-face-pane]');
  const dots=qa<HTMLButtonElement>(root,'[data-face-dot]');
  const prev=q<HTMLButtonElement>(root,'[data-face-prev]');
  const next=q<HTMLButtonElement>(root,'[data-face-next]');
  const iframe=q<HTMLIFrameElement>(root,'iframe');
  const demoLink=q<HTMLAnchorElement>(root,'[data-demo-link]');
  const headings=qa(root,'[data-lab-heading]');
  const sources=qa(root,'[data-lab-source]');
  const notes=qa(root,'[data-lab-notes]');
  const live=q(root,'[data-lab-announce]');
  if(tabs.length!==experiments.length||panes.length!==faces.length||!iframe||!next||!prev)return;
  root.dataset.labReady='true';
  let e=0, f=0, busy=false, planned=0, version=0, hasReached=false;
  let motion:Animation[]=[];
  const loadFrame=()=>{
    const item=experiments[e];
    if(iframe.getAttribute('src')===item.url)return;
    iframe.src=item.url;
  };
  const ready=()=>{hasReached=true;if(f===0)loadFrame();};
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){ready();observer.disconnect();}
    },{rootMargin:'140px'});
    observer.observe(root);
  }else ready();

  const setVisibility=(keep=-1)=>panes.forEach((pane,i)=>{
    pane.hidden=i!==f&&i!==keep;
    pane.inert=i!==f;
    if(i!==f)pane.setAttribute('aria-hidden','true');else pane.removeAttribute('aria-hidden');
  });
  const updateFace=()=>{
    dots.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===f)));
    const previous=faces[wrap(f-1)], following=faces[wrap(f+1)];
    q(root,'[data-side-prev]').textContent=previous;
    q(root,'[data-side-next]').textContent=following;
    prev.setAttribute('aria-label','Previous view: '+previous);
    next.setAttribute('aria-label','Next view: '+following);
    live.textContent=experiments[e].title+', '+faces[f];
    if(f===0&&hasReached)loadFrame();
  };
  const go=(target:number,direction:number)=>{
    planned=target;
    if(busy||f===target)return;
    if(document.activeElement&&panes[f].contains(document.activeElement))(direction===1?next:prev).focus();
    const old=f, former=panes[old], incoming=panes[target];f=target;
    if(reduced()||!incoming.animate){setVisibility();updateFace();return;}
    const nonce=++version;
    busy=true;setVisibility(old);updateFace();
    former.style.pointerEvents='none';
    const options={duration:380,easing:'cubic-bezier(.22,.78,.26,1)'};
    const orient=(offset:number, angle:number)=>'translateX('+offset+'%) rotateY('+angle+'deg) translateZ(-40px)';
    motion=[
      former.animate([{transform:'none',opacity:1},{transform:orient(-direction*44,direction*60),opacity:0}],options),
      incoming.animate([{transform:orient(direction*44,-direction*60),opacity:0},{transform:'none',opacity:1}],options),
    ];
    void Promise.allSettled(motion.map(animation=>animation.finished)).then(()=>{
      if(nonce!==version)return;
      former.style.pointerEvents='';busy=false;setVisibility();
      if(planned!==f)go(planned,planned===wrap(f+1)?1:-1);
    });
  };
  prev.addEventListener('click',()=>go(wrap(planned-1),-1));
  next.addEventListener('click',()=>go(wrap(planned+1),1));
  dots.forEach((button,i)=>button.addEventListener('click',()=>go(i,i===wrap(f+1)?1:-1)));
  for(const button of [prev,next,...dots])button.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();const direction=event.key==='ArrowLeft'?-1:1;go(wrap(planned+direction),direction);
  });
  tabs.forEach((button,i)=>button.addEventListener('click',()=>{
    if(i===e)return;
    version++;motion.forEach(animation=>animation.cancel());motion=[];busy=false;panes.forEach(pane=>{pane.style.pointerEvents='';});
    e=i;f=0;planned=0;hasReached=true;
    for(const panes of [headings,sources,notes])panes.forEach((pane,index)=>{pane.hidden=index!==i;});
    tabs.forEach((tab,index)=>tab.setAttribute('aria-pressed',String(index===i)));
    const item=experiments[e];iframe.title=item.title+' interactive experiment';demoLink.href=item.url;
    setVisibility();updateFace();
  }));
  setVisibility();updateFace();
}
