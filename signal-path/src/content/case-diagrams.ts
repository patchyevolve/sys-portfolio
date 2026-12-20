type Node = [id:string, col:number, row:number, caption:string, detail:string, kind?:'input'|'decision'|'output'|'control'];
type Edge = [from:string, to:string, label:string, mode?:'feedback'|'choice'];
type ExampleState = [title:string, value:string, effect:string];
export type CaseDiagram = {name:string; focus:string; nodes:Node[]; edges:Edge[]; preview:{label:string; note:string; states:ExampleState[]}};
export const caseDiagrams: Record<string,CaseDiagram> = {
 forge: {
  name:'Request handling and supervision', focus:'The gateway carries requests. A separate supervisor manages the plugin process.',
  nodes:[['client',0,0,'Client','HTTP or gRPC','input'],['gateway',1,0,'Gateway','Resolve the capability'],['bus',2,0,'Invocation bus','Dispatch to its plugin'],['plugin',3,0,'Plugin handler','Execute capability','output'],['config',1,1,'forge.toml','Plugin configuration','input'],['registry',2,1,'Capability registry','Registered handlers'],['supervisor',3,1,'Supervisor','Health and restart','control']],
  edges:[['client','gateway','request'],['gateway','bus','invoke'],['bus','plugin','dispatch'],['config','registry','register'],['registry','bus','lookup','choice'],['supervisor','plugin','monitor / restart','feedback']],
  preview:{label:'Plugin interruption and recovery',note:'Illustrative request trace. It distinguishes an interrupted request from a new request after recovery; it does not show automatic retry.',states:[['Before interruption','GET /health → 200','A request reaches the running plugin and the gateway returns its response.'],['Plugin interrupted','Plugin process stopped','The supervisor manages the process separately from the request path.'],['After recovery','Fresh GET /health → 200','Once the process is available again, a new request can get a response.']]},
 },
 opertur:{
  name:'From firmware to a native program',focus:'The normal path boots userspace from a mounted root. Kernel recovery is a separate branch.',
  nodes:[['firmware',0,0,'UEFI loader','Boot the kernel','input'],['kernel',1,0,'Kernel init','Platform and memory'],['mount',2,0,'Scheduler + root','Mount persistent storage'],['init',3,0,'Native init','Start system services'],['shell',3,1,'User console','Run a native ELF','output'],['recover',1,1,'Kernel recovery','Independent console','control']],
  edges:[['firmware','kernel','boot'],['kernel','mount','initialize'],['mount','init','launch PID 1'],['init','shell','userspace'],['kernel','recover','alternate path','choice']],
  preview:{label:'File persistence across a cold boot',note:'The verification described below used a separate local QEMU revision. This replay is illustrative, not bare-metal evidence.',states:[['Before shutdown','notes.txt written to installed disk','The file belongs to the regular user on the installed system.'],['Cold boot','Boot the installed disk','A fresh boot reads storage from disk; it does not reuse the earlier VM memory.'],['After login','notes.txt opens with saved content','The OS restores the user environment and reads the file back from the mounted filesystem.']]},
 },
 'cpp-shell':{
  name:'Commands, pipes and file descriptors',focus:'The parser separates the pipeline from the redirects. A built-in can execute directly; external stages use child processes.',
  nodes:[['read',0,0,'Readline','Read a command','input'],['parse',1,0,'Parser','Tokens, pipes and redirects','decision'],['child',2,0,'Child processes','Connect file descriptors'],['wait',3,0,'Shell prompt','Wait and accept next line','output'],['builtin',2,1,'Built-in','Run in shell when suitable']],
  edges:[['read','parse','line'],['parse','child','pipeline','choice'],['child','wait','exit'],['parse','builtin','built-in','choice'],['builtin','wait','return']],
  preview:{label:'Follow stdout through a pipe',note:'An illustrative shell walkthrough using sample filenames, not a command shell in the browser.',states:[['Command','cat events.txt | grep READY > result.txt','The shell parses two process stages and a redirect on the second stage.'],['Pipe','events.txt → cat → grep READY','The pipe delivers the first stage’s stdout to the filter’s stdin.'],['Redirect','result.txt ← READY worker','Filtered stdout goes to the result file instead of the terminal.']]},
 },
 'snake-6502':{
  name:'The 6502 game loop',focus:'Each tick reads input, advances the body state and writes the memory-mapped display. The delay feeds into the next tick.',
  nodes:[['manual',0,0,'Input register','Joystick / keyboard','input'],['choose',1,0,'Read direction','Manual or generated input'],['body',2,0,'Advance state','Head, tail and pellet'],['screen',3,0,'Mapped display','Write screen cells','output'],['auto',0,1,'Autopilot','Hamiltonian route','input'],['delay',2,1,'Tick delay','Pace the main loop','control']],
  edges:[['manual','choose','manual'],['auto','choose','generated'],['choose','body','step'],['body','screen','pixels'],['screen','delay','pace'],['delay','choose','next tick','feedback']],
  preview:{label:'Run a pellet turn',note:'An illustration of the state change that the assembly game renders, not an embedded emulator.',states:[['Before turn','Length 6 · pellet ahead','The input chooses a direction; the pellet is on the destination cell in this sample.'],['Eat','Head moves onto pellet','The body update keeps the tail instead of dropping a cell on the eating tick.'],['After turn','Length 7 · screen updates','The new body and the changed pellet position appear in the mapped display.']]},
 },
 simsus:{
  name:'A frame of orbital simulation',focus:'Each integration substep feeds updated body state back into gravity; rendering consumes the resulting positions and trails.',
  nodes:[['scene',0,0,'Preset scene','Mass and initial state','input'],['gravity',1,0,'Gravity solver','Compute acceleration'],['integrate',2,0,'Integrator','Advance body state'],['trails',3,0,'Trails + render','SFML / OpenGL output','output'],['state',2,1,'Updated state','Position and velocity','control']],
  edges:[['scene','gravity','seed'],['gravity','integrate','acceleration'],['integrate','trails','frame'],['integrate','state','substep'],['state','gravity','next update','feedback']],
  preview:{label:'Read the orbit trails',note:'Representative behavior only. The example is not a timing or numerical-accuracy result.',states:[['Initial condition','Two bodies start with sideways velocity','The preset supplies positions, velocities and masses.'],['Solver advances','Gravity bends both paths','Accelerations change the velocities before the next update.'],['Rendered frame','Earlier positions remain as trails','The trail lets you see curvature over time rather than dots with no history.']]},
 },
 ztxdx:{
  name:'Document access at the gateway',focus:'A permission decision happens before content is served. The output depends on authorization, not on the document alone.',
  nodes:[['request',0,0,'Client','Request a document','input'],['policy',1,0,'Gateway policy','Check identity and rules','decision'],['serve',2,0,'Document service','Serve permitted bytes','output'],['audit',3,0,'Audit outcome','Record access decision'],['deny',2,1,'Reject request','No document bytes','control']],
  edges:[['request','policy','request'],['policy','serve','allowed','choice'],['serve','audit','result'],['policy','deny','denied','choice']],
  preview:{label:'Compare two access decisions',note:'Fictional roles and document. The walkthrough shows expected access behavior, not a security assessment.',states:[['Approved request','Project member → weekly-report.pdf','The gateway permits this sample role to receive the document.'],['Denied request','Unapproved role → no document','The authorization decision keeps the content from being served.']]},
 },
 'd-code-r':{
  name:'From a sensor signal to operator review',focus:'Alerts are ingested and stored; a separate stream carries updates to the dashboard.',
  nodes:[['sensor',0,0,'Sensor daemon','Observe local activity','input'],['detect',1,0,'Detection','Create an alert'],['ingest',2,0,'Alert API','Accept and record alert'],['dashboard',3,0,'Dashboard','Operator reviews event','output'],['store',2,1,'Stored alerts','Retrieve history'],['stream',3,1,'Event stream','Deliver updates','control']],
  edges:[['sensor','detect','activity'],['detect','ingest','alert'],['ingest','store','persist'],['ingest','stream','notify'],['stream','dashboard','live update'],['store','dashboard','history']],
  preview:{label:'Inspect a synthetic alert',note:'Sample defensive dashboard interaction only. No attack simulator or packet inputs are included.',states:[['Feed idle','No new records','A sensor and API can be active while the operator has nothing new to inspect.'],['Alert arrives','Sensor A · synthetic event','The alert is visible in the feed once relayed to the dashboard.'],['Open alert','Review severity, time and sensor','The operator inspects the alert details; a signal is not proof of a confirmed incident.']]},
 },
 'network-fundamentals-lab':{
  name:'Separate naming from reachability',focus:'A failed lookup can stop a request before routing or the service is ever reached.',
  nodes:[['client',0,0,'Lab client','Request lab.test','input'],['dns',1,0,'Local resolver','Find service address','decision'],['router',2,0,'Router boundary','Check reachability'],['service',3,0,'Local service','Respond to request','output'],['inspect',1,1,'Inspect lookup','Check the DNS result','control']],
  edges:[['client','dns','resolve'],['dns','router','address','choice'],['router','service','forward'],['dns','inspect','no answer','choice'],['inspect','dns','retest','feedback']],
  preview:{label:'Try the same request twice',note:'Fictional isolated lab; the private repository and actual configuration are not shown.',states:[['Name missing','lab.test → no answer','The request never reaches the local service by name. A missing DNS answer is not proof that the service stopped.'],['DNS corrected','lab.test → local address','The same request now reaches the router and the service can reply.']]},
 },
 sprintbridge:{
  name:'Resume evidence versus fit scoring',focus:'The model suggests a skill. The supporting quote is checked before a skill can enter the fit calculation.',
  nodes:[['doc',0,0,'Resume','PDF text or OCR','input'],['model',1,0,'Model suggestion','Skill with a quote'],['check',2,0,'Quote check','Compare with source','decision'],['store',3,0,'Evidence-backed skill','Save matched quote','output'],['omit',2,1,'Discard suggestion','Unsupported quote','control'],['score',3,1,'Fit calculation','Deterministic scoring']],
  edges:[['doc','model','text'],['model','check','validate'],['check','store','match','choice'],['check','omit','no match','choice'],['store','score','verified input']],
  preview:{label:'Follow a skill into a fit score',note:'Fictional resume text; no applicant data or personal attribution from the team project.',states:[['Model proposes','Python · quote: “Python report pipeline”','A proposed skill comes with a short quotation.'],['Evidence matches','Quote found in source text','Python can be kept as evidence-backed input to the fit calculation.'],['Evidence absent','Quote not found → discard','An unsupported suggestion must not contribute to the matching score.']]},
 },
 hotnet:{
  name:'Evidence handoff into human review',focus:'A case runs in the background. The reviewer gets findings with provenance, not an automated verdict.',
  nodes:[['input',0,0,'Evidence submission','Files and case manifest','input'],['queue',1,0,'Job queue','Schedule processing'],['run',2,0,'Case run','Process manifest'],['findings',3,0,'Typed findings','Project case outputs'],['review',3,1,'Reviewer','Inspect linked evidence','output']],
  edges:[['input','queue','enqueue'],['queue','run','process'],['run','findings','emit'],['findings','review','provenance']],
  preview:{label:'Review why two records are linked',note:'All sample records are fictional. A match is a lead for human review, not a finding of guilt.',states:[['Submit fixture','Record A · Record B','The sample case contains two records with their source references.'],['Review finding','Shared reference #42','The projected link identifies the specific reference shared by the records.'],['Inspect provenance','Open the two source references','A reviewer can examine the underlying evidence before deciding whether the link matters.']]},
 },
 livevolley:{
  name:'From local signals to the wallpaper',focus:'The sampler publishes state; the GNOME extension renders that state. Sustained audio and silence select different modes.',
  nodes:[['audio',0,0,'Audio levels','Activity and quiet','input'],['mode',1,0,'Mode state','System or Music','decision'],['socket',2,0,'Local socket','Publish scene state'],['renderer',3,0,'GNOME extension','Render per display','output'],['system',0,1,'System signals','Local measurements','input']],
  edges:[['audio','mode','audio state'],['system','mode','system state'],['mode','socket','publish'],['socket','renderer','scene update']],
  preview:{label:'Compare quiet and active audio',note:'Scene behavior is illustrated here, not a GNOME screen capture.',states:[['Quiet','System mode','When audio is inactive, the scene follows the normal system state.'],['Sustained audio','Music mode','The sampler changes mode, and the extension updates the particle scene.'],['Quiet again','Return to System','As the quiet interval is met, the visual scene settles back to system mode.']]},
 },
 'forge-core':{
  name:'Plan, apply and validate a bounded edit',focus:'The controller coordinates proposal, review and a scoped edit. Validation can feed back into another bounded iteration.',
  nodes:[['task',0,0,'Task + repo context','Read target context','input'],['plan',1,0,'Planner','Propose an edit'],['review',2,0,'Critic / controller','Review proposal','decision'],['apply',3,0,'Dispatcher','Apply scoped change'],['check',3,1,'Validation','Check outcome','decision'],['finish',2,1,'Result','Report or snapshot','output']],
  edges:[['task','plan','context'],['plan','review','proposal'],['review','apply','proceed','choice'],['apply','check','verify'],['check','finish','finish','choice'],['check','plan','iterate','feedback']],
  preview:{label:'Check a small calculator repair',note:'Illustrative benign sample. The review and validation are not proof of reliability on arbitrary edits.',states:[['Before the edit','add(2, 3) → -1 · expected 5','A concrete failing check gives the repair a bounded objective.'],['Proposed change','return a - b → return a + b','Only the target method changes in this illustrative example.'],['Recheck','add(2, 3) → 5','A passing sample shows the expected result for that case, not every calculator behavior.']]},
 }
};
