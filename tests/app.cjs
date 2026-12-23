// Dependency-free smoke checks against the HTML entry, real JS and fixture hosts.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const path=require('node:path')
const panel=path.join(__dirname,'../plugin/panel')
const html=fs.readFileSync(panel+'/index.html','utf8')
const source=[...html.matchAll(/<script src="([^"]+)">/g)].map(m=>fs.readFileSync(panel+'/'+m[1],'utf8')).join('\n')
const nop=()=>{}
class El {
  constructor(){
    this.children=[];this.dataset={};this.style={};this.classList={toggle:nop,add:nop,remove:nop};this.value=''
    this.clientWidth=950;this.clientHeight=620;this.listeners={}
  }
  addEventListener(name,fn){this.listeners[name]=fn}
  getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight}}
  closest(){return null}
  setPointerCapture(id){this.pointer=id}
  hasPointerCapture(id){return this.pointer===id}
  scrollIntoView(){}
  setAttribute(k,v){this[k]=v}
  replaceChildren(...nodes){this.children=nodes}
  append(...nodes){this.children.push(...nodes)}
  add(n){this.append(n)}
  getContext(){return new Proxy({createLinearGradient:()=>({addColorStop:nop}),createRadialGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]||nop})}
  showModal(){this.open=true}
  close(){this.open=false;this.onclose?.()}
  setCustomValidity(v){this.error=v}
}
async function boot(orca,storage={},code=source){
  const elements=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(([,id])=>[id,new El()]))
  const nav=[...html.matchAll(/data-region="([^"]+)"/g)].map(([,region])=>Object.assign(new El(),{dataset:{region}}))
  const pager=new El(),queue=new Map(),events={}
  const filters=[...html.matchAll(/data-filter="([^"]+)"/g)].map(([,filter])=>Object.assign(new El(),{dataset:{filter}}))
  const window={orca,addEventListener:nop}
  const document={body:new El(),getElementById:id=>elements[id],createElement:()=>new El(),querySelector:()=>pager,
    querySelectorAll:q=>q==='.close'?[]:q==='nav button'?nav:filters,addEventListener:(name,fn)=>events[name]=fn}
  const env={window,document,Option:class{constructor(t,v){this.value=v;this.text=t}},
    matchMedia:()=>({matches:false}),innerWidth:1200,performance,clearTimeout:key=>queue.delete(key),
    setInterval:nop,requestAnimationFrame:fn=>{fn();return 0},setTimeout:(fn,ms)=>{queue.set(fn,ms);return fn},
    localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v}}
  await vm.runInNewContext(code,env)
  await new Promise(setImmediate)
  return {el:elements,nav,queue,events,document,filters,env}
}
const submit={preventDefault:nop}
const settle=async()=>{for(let i=0;i<6;i++)await new Promise(setImmediate)}
// Card → button → the whole hub → a click. The trade stays, the former owner makes room.
async function workplace(){
  const store={},{el,env,document,events}=await boot(null,store),seats=el.stage.children.filter(e=>e.className==='seat')
  el.lang.value='ru';el.lang.onchange();
  const saved=()=>JSON.parse(Object.values(store)[0]).config['demo:caravel'].people,hero=i=>el.buttons.children[i]
  assert.equal(seats.length,18);assert.ok(seats.every(e=>e.hidden))
  const open=i=>hero(i).onclick()
  open(1);assert.match(el.post.textContent,/^Рабочее место: Большой зал · место 2 · Авто$/)
  assert.equal(el.release.hidden,true);const job=el.job.value
  el.nickname.value='Маг';el.assign.onclick()
  assert.equal(el.editor.open,false);assert.equal(el.picker.hidden,false);assert.match(el.pickerText.textContent,/^Маг: /)
  assert.equal(seats.filter(e=>!e.hidden).length,18);assert.ok(parseInt(el.zoom.textContent)<60)
  seats[14].onpointerenter();assert.match(seats[14].children[0].textContent,/^Обсерватория · место 2\nСейчас здесь: Ива$/)
  seats[14].onclick();await settle()
  assert.equal(el.picker.hidden,true);assert.ok(seats.every(e=>e.hidden));assert.equal(el.zone.value,'3')
  const [key]=Object.keys(saved());assert.equal(saved()[key].place,14);assert.equal(saved()[key].alias,'Маг')
  open(1);assert.match(el.post.textContent,/Обсерватория · место 2$/);assert.equal(el.job.value,job);assert.equal(el.release.hidden,false)
  // Saving the card keeps the place, Escape leaves it, "Auto" gives it back.
  el.profile.onsubmit(submit);await settle();assert.equal(saved()[key].place,14)
  open(1);el.assign.onclick();events.keydown({key:'Escape'});await settle()
  assert.equal(el.picker.hidden,true);assert.equal(saved()[key].place,14)
  // Somebody else takes the place.
  open(0);el.assign.onclick();seats[14].onclick();await settle()
  assert.equal(saved()[key].place,undefined);assert.equal(Object.values(saved()).filter(p=>p.place===14).length,1)
  open(0);el.release.onclick();assert.match(el.post.textContent,/Авто$/);el.profile.onsubmit(submit);await settle()
  // The switch for the names under the heroes is remembered.
  const labels=()=>JSON.parse(Object.values(store)[0]).names,first=labels()
  el.tags.onclick();await settle();assert.equal(labels(),!first);el.tags.onclick();await settle();assert.equal(labels(),first)
  assert.ok(Object.values(saved()).every(p=>p.place===undefined))
  // The two command seats belong to roles.
  open(6);assert.equal(el.assign.disabled,true);assert.match(el.post.textContent,/Командный стол/)
  el.duty.value='crew';el.duty.onchange();assert.equal(el.assign.disabled,false);el.editor.close()
  // Another project ends the choice.
  open(1);el.assign.onclick();el.rooms.onchange({target:{value:'vault'}});assert.equal(el.picker.hidden,true)
  // Settings from before 0.6: a companion that was merely missing arrives, a chosen one stays.
  const {hash}=env.Hall,old={edition:4,speed:24,demos:env.Hall.demoRooms(),demo:'meridian',config:{'demo:meridian':{people:{}}}},people=old.config['demo:meridian'].people
  const ids=old.demos[1].agents.map(a=>hash(a.id)),lacking=ids.find(k=>k%4),chosen=ids.find(k=>k%4===0)
  people[lacking]={charm:0};if(chosen)people[chosen]={charm:0}
  const name=Object.keys(store)[0],kept={[name]:JSON.stringify(old)},again=await boot(null,kept)
  again.el.lang.value='ru';again.el.lang.onchange();await settle()
  const now=JSON.parse(kept[name]).config['demo:meridian'].people
  assert.equal(now[lacking].charm,undefined);if(chosen)assert.equal(now[chosen].charm,0)
  assert.equal(JSON.parse(kept[name]).edition,5)
  // A demo team saved under its former name keeps its people and settings, a team made by hand is left alone.
  const past={edition:5,speed:24,demos:env.Hall.demoRooms(),demo:'former',config:{'demo:former':{weather:'rain',people:{}}}}
  Object.assign(past.demos[1],{id:'former',name:'Former',agents:past.demos[1].agents.slice(1)})
  past.demos.push(env.Hall.demo('mine','Mine','lab',3))
  const box={[name]:JSON.stringify(past)},third=await boot(null,box)
  third.el.lang.value='ru';third.el.lang.onchange();await settle()
  const db=JSON.parse(box[name])
  assert.equal(db.demos.map(r=>r.id).join(),'caravel,meridian,vault,mine');assert.equal(db.demo,'meridian')
  assert.equal(db.demos[1].name,'Меридиан');assert.equal(db.demos[1].agents.length,9);assert.equal(db.demos[3].name,'Mine')
  assert.equal(db.config['demo:meridian'].weather,'rain');assert.equal(db.config['demo:former'],undefined)
}
// Who waits is marked at the edge, the bell and the desk map lead there, the day can be replayed.
async function signs(){
  const store={},{el,env,document}=await boot(null,store),spot=k=>el.stage.children.filter(e=>e.className==='hotspot').find(e=>e.dataset.spot===k||e.title===k)
  el.lang.value='ru';el.lang.onchange()
  const spots=el.stage.children.filter(e=>e.className==='hotspot'),bell=spots.at(-1),desk=spots.at(-2)
  assert.match(bell.title,/^Ждут тебя: Ива$/);assert.equal(desk.title,'Карта пяти зон')
  // Iva waits in the observatory, outside the first view.
  const mark=el.callers.children.at(-1);assert.equal(mark.className,'caller');assert.match(mark.title,/^Ива · Ждёт ответа · 3 мин$/)
  mark.onclick();assert.equal(el.zone.value,'3')
  el.zone.value='4';el.zone.onchange();bell.onclick();assert.equal(el.zone.value,'3')
  desk.getBoundingClientRect=()=>({left:0,top:0,width:100,height:50})
  desk.onpointermove({clientX:10,clientY:25});assert.match(desk.title,/ · В работе \d/)
  desk.onpointermove({clientX:50,clientY:5});assert.match(desk.title,/Ждут тебя 1/)
  desk.onclick({detail:1,clientX:50,clientY:48});assert.equal(el.zone.value,'4')
  desk.onclick({detail:0});assert.equal(el.zone.value,'3')
  // The chronicle: one lane for everybody, the slider moves the clock and stops the replay.
  el.chronicle.onclick();assert.equal(el.shift.open,true);assert.equal(el.shiftSum.children.length,4)
  const lanes=el.lanesDay.children.filter(e=>e.className==='shiftLane');assert.equal(lanes.length,10)
  assert.ok(lanes.every(lane=>lane.children[1].children.length>2))
  const end=el.momentTime.textContent;el.moment.value='100';el.moment.oninput();assert.notEqual(el.momentTime.textContent,end)
  lanes[3].children[0].onclick();assert.equal(el.shift.open,false)
  // The demo day is never written down. Narrow mode is remembered.
  assert.equal(JSON.stringify(store).includes('\\"shift\\"'),false)
  assert.equal(el.slim.hidden,true);env.innerWidth=400
  el.slim.onclick();await settle();assert.equal(JSON.parse(Object.values(store)[0]).slim,true);assert.equal(el.slim['aria-pressed'],'true')
  el.slim.onclick();await settle();assert.equal(JSON.parse(Object.values(store)[0]).slim,false)
}
// Orca is stricter than a browser: 64 KiB in one message and not a single undefined.
async function strict(){
  const kept=new Map(),subs={},refused=[],plain=v=>v===null||['string','boolean','number'].includes(typeof v)||typeof v==='object'&&Object.values(v).every(plain)
  let state='working',busy=true
  const deny=(code,more)=>{refused.push(code);throw Object.assign(Error(code),{code},more)}
  const orca={on:(k,fn)=>subs[k]=fn,host:{call:async(method,params={})=>{
    if(!plain(params))deny('invalid_params');if(Buffer.byteLength(JSON.stringify(params))>65536)deny('oversized')
    if(method==='storage.get')return {value:kept.has(params.key)?JSON.parse(kept.get(params.key)):null}
    if(method==='storage.set'){if(busy){busy=false;deny('rate_limited',{retryAfterMs:1})}kept.set(params.key,JSON.stringify(params.value));return {ok:true}}
    if(method==='workspace.readContext')return {workspaceId:'W1',branch:'main',displayName:'main',terminals:[]}
    if(method==='plugin.request')return {output:{id:'repo:local:P',name:'alpha',members:['W1'],missing:0,truncated:false,agents:[{terminalId:'t1',sessionId:'s1',agent:'codex',state,title:'One',workspace:'W1',branch:'main'}]}}
    return {ok:true}
  }}}
  // Settings of 0.9 lay under one key, too many rooms for one message.
  const items=Array.from({length:160},(_,i)=>({key:'k'+i,hero:'h',job:'Кузнец, мастер',at:Date.now()-i*1e3,min:5,turns:1,grade:0}))
  const config={};for(let i=0;i<9;i++)config['live:old'+i]={people:{},region:'cave',ledger:{items,running:{},completed:160}}
  // They and the archive are found under the names of that time, and what lies there is left alone.
  kept.set('hearth-v1',JSON.stringify({lang:'ru',config,edition:5,speed:24}))
  assert.ok(Buffer.byteLength(kept.get('hearth-v1'))>65536)
  const was=JSON.stringify([{key:'old-agent',project:'live:old1',name:'old1',alias:'Веда',job:'Смотритель',agent:'codex',model:'GPT',effort:'high',code:'',charm:0,first:1e12,last:1e12+6e4}]);kept.set('hearth-agents-live-0',was)
  let app=await boot(orca)
  const wait=async()=>{for(let i=0;i<8;i++){await settle();for(const [fn,ms] of [...app.queue])if(ms>=140){app.queue.delete(fn);fn()}}await settle()}
  await wait();state='done';app.el.refresh.onclick();await wait();app.el.tags.onclick();await wait()
  assert.deepEqual([...new Set(refused)],['rate_limited'])
  const index=JSON.parse(kept.get('hall-v1'));assert.ok(Object.values(index.config).every(v=>v===1));assert.equal(Object.keys(index.config).length>=10,true)
  assert.ok([...kept.values()].some(v=>JSON.parse(v).ledger?.items.length===1),'A finished task without a sender is not saved')
  const archive=JSON.parse(kept.get('hall-agents-live-0'));assert.ok(archive.length>1&&archive.some(a=>a.key==='old-agent'&&a.alias==='Веда'),'The old archive goes on in the new place')
  assert.equal(kept.get('hearth-agents-live-0'),was)
  // The next start reads the same rooms back.
  app=await boot(orca);await wait();app.el.tags.onclick();await wait()
  assert.deepEqual(JSON.parse(kept.get('hall-v1')).config,index.config)
  assert.equal([...kept].filter(([k,v])=>k.startsWith('hall-room-')&&JSON.parse(v).ledger?.items.length===160).length,9)
  assert.deepEqual([...new Set(refused)],['rate_limited'])
}
// One room per repository, a visible reason for every gap and a viewer that never mixes agents.
async function grouped(){
  const subs={},hash=(await boot(null)).env.Hall.hash
  let team={id:'repo:local:P',name:'alpha',members:['old-main','W2'],missing:0,truncated:false,agents:[
    {terminalId:'t1',sessionId:'s1',agent:'codex',state:'working',title:'One',workspace:'W1',branch:'main'},
    {terminalId:'t2',sessionId:'s2',agent:'claude',state:'done',title:'Two',workspace:'W2',branch:'fix/map'}]}
  let answer=()=>({lines:['\x1b]0;secret title\x07plain \x1b[31mred\x1b[0m\u202e <b>x</b>']}),hold=null,asked=[]
  const config={'live:old-main':{region:'cave',weather:'night',people:{[hash('s1')]:{alias:'Ада'}}}}
  const store={lang:'ru',config,edition:4,speed:24}
  const orca={on:(k,fn)=>subs[k]=fn,host:{call:async(method,params)=>{
    if(method==='storage.get')return {value:store}
    if(method==='workspace.readContext')return {workspaceId:'W1',branch:'main',displayName:'main',terminals:[]}
    if(method==='agents.list')return {agents:[{terminalId:'t1',sessionId:'s1',agent:'codex',state:'working',title:'One'}]}
    if(method!=='plugin.request')return {ok:true}
    asked.push(params)
    if(params.name==='hall.tail')return {output:await answer(params.input)}
    if(hold)await hold
    if(team instanceof Error)throw team
    return {output:JSON.parse(JSON.stringify(team))}
  }}}
  const app=await boot(orca);await settle()
  const {el,queue}=app,row=i=>el.crew.children[i],copy=i=>row(i).children[0].children[1].children
  const due=async()=>{for(const [fn,ms] of [...queue])if(ms>=140){queue.delete(fn);fn()}await settle()}
  assert.equal(el.size.textContent,2);assert.equal(el.rooms.children[0].text,'alpha');assert.equal(el.notice.textContent,'')
  assert.deepEqual([0,1].map(i=>copy(i)[4].textContent),['⑂ main','⑂ fix/map'])
  // Names, theme and weather set for a branch before 0.5 arrive in the shared room once.
  assert.equal(copy(0)[0].children[0].textContent,'Ада')
  assert.equal(store.config['live:repo:local:P'].region,'cave');assert.deepEqual([...store.config['live:repo:local:P'].from],['old-main'])
  // An event during a slow request survives the older answer. Foreign workspaces are ignored.
  let go;hold=new Promise(r=>go=r)
  await due();el.refresh.onclick();await settle()
  subs['agent.status.changed']({workspaceListId:'W2',terminalId:'t2',sessionId:'s2',state:'waiting'})
  subs['agent.status.changed']({workspaceListId:'elsewhere',terminalId:'t1',sessionId:'s1',state:'done'})
  assert.equal(el.waiting.textContent,1)
  go();hold=null;await settle()
  assert.deepEqual([el.working.textContent,el.waiting.textContent,el.done.textContent],[1,1,0])
  // The viewer: plain text, a reason when there is none, nothing left after closing.
  const open=async id=>{[...el.crew.children].find(c=>c.children[0].children[1].children[4].textContent.includes(id)).children[1].children[0].onclick();await settle()}
  await open('main')
  assert.equal(el.output.textContent,'plain red <b>x</b>');assert.equal(el.watchState.textContent,'Только чтение · 60 строк')
  assert.deepEqual({...asked.at(-1).input},{workspace:'W1',sessionId:'s1',terminalId:'t1'})
  answer=()=>({reason:'gone'});await due()
  assert.equal(el.output.textContent,'');assert.equal(el.watchState.textContent,'Нет активного терминала')
  answer=()=>{throw Object.assign(Error('x'),{code:'timeout'})};await due()
  assert.equal(el.watchState.textContent,'Терминал не ответил · timeout')
  // A late answer for the first agent must not appear under the second one.
  let late;answer=input=>input.terminalId==='t1'?new Promise(r=>late=()=>r({lines:['FIRST']})):{lines:['SECOND']}
  await open('main');await open('fix/map');assert.equal(el.output.textContent,'SECOND')
  late();await settle();assert.equal(el.output.textContent,'SECOND')
  el.monitor.close();assert.equal(el.output.textContent,'')
  const before=asked.filter(a=>a.name==='hall.tail').length;await due()
  assert.equal(asked.filter(a=>a.name==='hall.tail').length,before)
  // Another project closes the viewer.
  answer=()=>({lines:['x']});await open('main');assert.equal(el.monitor.open,true)
  const original=team,roles=()=>el.buttons.children.map(b=>b.dataset.duty)
  const originalRoles=roles()
  assert.deepEqual([...originalRoles].sort(),['aide','lead'])
  team={...team,id:'repo:local:Q',name:'beta',members:['Q1'],agents:[{terminalId:'q',sessionId:'q',agent:'codex',state:'working',workspace:'Q1',branch:'main'}]}
  subs['workspace.changed']({});await due();await settle()
  assert.equal(el.monitor.open,false);assert.equal(el.output.textContent,'');assert.equal(el.rooms.children[0].text,'beta')
  // A single empty answer is asked again before the room is given up.
  const beta=team;team=null;el.refresh.onclick();await settle()
  assert.equal(el.rooms.children[0].text,'beta');assert.equal(el.size.textContent,1)
  await due();assert.equal(el.size.textContent,0)
  team=beta;el.refresh.onclick();await settle();assert.equal(el.size.textContent,1)
  // A worker failure is named, never hidden behind a shorter list.
  team=Object.assign(Error('no'),{code:'capability_denied'})
  subs['workspace.changed']({});await due();await settle()
  assert.equal(el.size.textContent,1)
  assert.equal(el.notice.textContent,'Видна только открытая ветка: команда проекта не загрузилась. (capability_denied)')
  team={...original,agents:[]}
  subs['workspace.changed']({});await due();await settle()
  team={...original,agents:original.agents.slice().reverse().map(a=>({...a,sessionId:null}))}
  el.refresh.onclick();await settle()
  assert.deepEqual(roles(),[...originalRoles].reverse())
  team=original
  el.refresh.onclick();await settle()
  assert.deepEqual(roles(),originalRoles)
  // Whole device pixels at a fractional zoom, with no seam between neighbours.
  const drawn=[],g=app.env.HubCamera.sharpen({fillRect:(...a)=>drawn.push(a),save:nop,restore:nop,translate:nop,scale:nop,rotate:nop,setTransform:nop})
  g.setTransform(1.5,0,0,1.5,0,0);g.translate(3.2,0);g.scale(1.37,1.37)
  for(let i=0;i<9;i++)g.fillRect(i,0,1,1)
  const edges=drawn.map(([x,,w])=>[(3.2+1.37*x)*1.5,(3.2+1.37*(x+w))*1.5])
  for(const e of edges.flat())assert.ok(Math.abs(e-Math.round(e))<1e-9)
  for(let i=1;i<9;i++)assert.ok(Math.abs(edges[i][0]-edges[i-1][1])<1e-9)
  assert.equal(app.env.HubCamera.density(900,600,2),2);assert.equal(app.env.HubCamera.density(9000,3000,2),1)
}
// Crowns bend without a second map, leaves start on real twigs, and still time means a still scene.
function nature(env){
  const {HubWorld:world,GuildWeather:weather,GuildGrove:grove}=env
  let image;const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:i=>image=i}
  for(const region of ['guild','cave','lab','vesper']){
    world.create(ctx,region,'dusk')
    const map=new Uint32Array(image.data.buffer),f=world.foliage(),W=world.width
    assert.equal(world.foliage(),null,'The sheet is handed over once')
    assert.ok(f.crowns.length>60&&f.grass.length>100)
    let wrong=0,open=0
    for(const c of f.crowns)for(let j=0;j<c.h;j++)for(let i=0;i<c.w;i++){
      const v=f.data[(c.leaf[1]+j)*f.width+c.leaf[0]+i]
      if(!(v>>>24))continue
      if(v!==map[(c.y+j)*W+c.x+i])wrong++
      if(!(f.data[(c.back[1]+j)*f.width+c.back[0]+i]>>>24))open++
    }
    assert.deepEqual([wrong,open],[0,0],region)
    const {anchors}=world,decks=anchors.decks
    assert.ok(decks.length>10)
    decks.forEach(([x,y,w,h],i)=>decks.slice(i+1).forEach(([a,b,c,d])=>assert.ok(x>=a+c||a>=x+w||y>=b+d||b>=y+h,'Decks overlap')))
    // Loose leaves and sparks: few at once, never over a roof, identical for the same moment.
    const draw=(name,t)=>{const out=[],g={},box=(_,x,y)=>out.push([x,y]);
      if(name==='leaves')grove.leaves(g,{},t,f,weather.wind,box,()=>true,anchors,nop);else grove.fireflies(g,t,anchors,box,()=>true,nop,1,region);return out}
    let most=0
    for(let t=0;t<120;t+=3){
      most=Math.max(most,draw('leaves',t).length/7)
      for(const [x,y] of draw('fireflies',t))assert.ok(!['floor','roof'].includes(anchors.cover(x,y)))
      assert.deepEqual(draw('leaves',t),draw('leaves',t))
    }
    assert.ok(most<=16&&(region==='cave'||most>0),region+' '+most)
    // The large leaves of a gust begin at a crown and end at the foot of the same tree.
    const trees=f.crowns.filter(c=>c.power>=.5&&!c.needles);let count=0
    if(region==='guild')assert.ok(f.crowns.some(c=>c.needles),'Firs are marked')
    // The tresses of a willow swing at their ends, its top stays. Other crowns bend from the foot.
    const willows=f.crowns.filter(c=>c.weeps);assert.equal(willows.length>0,region!=='cave')
    for(const c of willows.slice(0,2)){
      let top=0,ends=0,wide=0,t=0;const g={drawImage:(_,sx,sy,w,h,x,y)=>{if(w===6||sx<c.leaf[0]||sx+w>c.leaf[0]+c.w||sy<c.leaf[1]||sy+h>c.leaf[1]+c.h)return;if(!t)wide+=w*h;const d=Math.abs(x-c.x-(sx-c.leaf[0]));if(sy-c.leaf[1]<c.h*.12)top=Math.max(top,d);if(sy-c.leaf[1]>c.h*.8)ends=Math.max(ends,d)}}
      for(t=0;t<12;t+=.5)grove.canopy(g,{scale:1,ty:0},t,{...f,sheet:{},crowns:[c]},weather.wind,()=>true)
      assert.ok(top<=1&&ends>=1&&ends<=7,region+' '+top+' '+ends)
      assert.ok(wide>=c.w*c.h,'The strips of a willow leave a gap')
    }
    for(let t=0;t<90;t+=.9){
      const now=grove.petals(t,f,weather.wind,anchors)
      assert.ok(now.length<=48);count+=now.length
      assert.deepEqual(now,grove.petals(t,f,weather.wind,anchors))
      for(const p of now){
        assert.ok(trees.some(c=>p.ground>=c.foot[1]+3&&p.ground<=c.foot[1]+27&&p.y>=c.y-3&&p.y<=p.ground+1&&p.x>c.x-20&&p.x<c.x+c.w+190),region+' '+JSON.stringify(p))
        if(p.down)assert.ok(!['floor','roof'].includes(anchors.cover(p.x,p.ground)))
      }
    }
    assert.ok(count>60,region+' '+count)
  }
  let quiet=0,peak=0;for(let i=0;i<4000;i++){const w=weather.wind(400,i*.1);quiet+=w<.35;peak=Math.max(peak,w)}
  assert.ok(quiet>2400&&peak>.8&&peak<1.4)
}
async function main(){
  const store={}
  const {el,queue,nav,document,events,filters,env}=await boot(null,store)
  const modes=(await boot(null)).el
  modes.trail.onclick()
  assert.equal(modes.journey.hidden,false)
  assert.match(modes.routeText.textContent,/Astrid/)
  modes.nextStop.onclick()
  assert.ok(modes.routeText.textContent.includes('2/'))
  modes.quiet.onclick()
  assert.equal(modes.journey.hidden,true)
  assert.equal(modes.quiet['aria-pressed'],'true')
  modes.quiet.onclick()
  assert.equal(modes.quiet['aria-pressed'],'false')
  modes.awards.onclick()
  assert.match(modes.progressText.textContent,/14/)
  assert.equal(modes.starLinks.children.length,14)
  modes.starLinks.children[0].onclick()
  // A star shows its hero and the whole chain, a step of the chain leads on, a second click lets go.
  assert.equal(modes.starInfo.hidden,false);assert.ok(modes.starName.textContent)
  assert.ok(modes.starChain.children.length>1&&modes.starChain.children.length<=9)
  modes.starLinks.children[0].onclick();assert.equal(modes.starInfo.hidden,true)
  modes.starLinks.children[5].onclick();modes.starGo.onclick();assert.equal(modes.cabinet.open,false);modes.awards.onclick()
  modes.visitTown.onclick()
  assert.equal(modes.cabinet.open,false)
  assert.equal(el.crew.children.length,10);assert.equal(el.size.textContent,10)
  el.crew.children[0].children[1].children[0].onclick()
  assert.equal(el.crew.children[0].children[2].className,'moreInfo')
  el.crew.children[0].children[1].children[0].onclick()
  const choice=el.modelFilter.children[1].value;el.modelFilter.value=choice;el.modelFilter.onchange()
  assert.ok(el.crew.children.length>0&&el.crew.children.length<10)
  el.all.onclick()
  assert.deepEqual([el.working.textContent,el.waiting.textContent,el.done.textContent],[8,1,1])
  assert.equal(el.events.children.length,3)
  assert.equal(env.GuildText.lang,'en')
  assert.equal(el.hints.hidden,true);el.help.onclick();assert.equal(el.hints.hidden,false);el.help.onclick()
  el.searchTeam.value='no-such-person';el.searchTeam.oninput();assert.equal(el.crew.children[0].textContent,'No matches')
  el.all.onclick();assert.equal(el.crew.children.length,10)
  el.lang.value='fr';el.lang.onchange();assert.equal(el.zone.children[5].text,'Cuisine')
  el.lang.value='ru';el.lang.onchange()
  nature(env)
  assert.equal(el.speed.value,'24')
  assert.equal(el.buttons.children[6].dataset.duty,'lead')
  assert.equal(el.buttons.children[7].dataset.duty,'aide')
  assert.equal(el.staff.children.length,0)
  el.porter.onclick();assert.match(el.speech.textContent,/чай/)
  el.mishap.onclick();assert.equal(el.zoom.textContent,'100%')
  const packet={title:'[model:Opus 5.6] [effort:xhigh] [role:aide] [say:On it] [exit:3] Verify'}
  const normalized=env.Hall.normalize([packet])[0]
  assert.deepEqual([normalized.model,normalized.effort,normalized.role,normalized.note,normalized.title],
    ['Opus 5.6','xhigh','aide','On it','Verify'])
  assert.ok(normalized.failure)
  const liveActors=env.Hall.roster({id:'room',agents:[normalized]}, {})
  const scene=new env.GuildLife.Scene(),always={covers:()=>true}
  scene.observe(liveActors,liveActors,false,0)
  assert.equal(scene.lead,undefined)
  const art=vm.runInNewContext('Atelier',env)
  art.advance(liveActors[0],0,.1)
  scene.step(liveActors,4,.1,always,true)
  assert.ok(scene.crash)
  scene.step(liveActors,12,.1,always,true)
  assert.equal(scene.speech.text,'On it')
  assert.equal(scene.crash,null)
  scene.observe(liveActors,liveActors,false,13)
  scene.step(liveActors,30,.1,always,true)
  assert.equal(scene.crash,null)
  assert.equal(scene.speech,null)
  const active=env.Hall.roster(env.Hall.demoRooms()[0],{})
  let errands=0
  for(let f=0;f<=24*60;f++)for(const a of active){art.advance(a,f/24,1/24);if(a===active[0]&&['errand','curio'].includes(a.dest.activity)&&!a.walking)errands++}
  assert.equal(active[6].x,733);assert.equal(active[7].x,801)
  assert.equal(active[0].state,'working');assert.ok(errands>10)
  scene.order(35,active,'captain')
  for(let f=0;f<24*20&&!scene.refreshment;f++)scene.step(active,35+f/24,1/24,always,true)
  assert.ok(scene.refreshment)
  el.history.onclick();assert.equal(el.events.children.length,10)
  filters[1].onclick();assert.equal(el.crew.children.length,1)
  el.crew.children[0].children[0].onclick();assert.equal(el.zoom.textContent,'132%')
  el.all.onclick();assert.equal(el.crew.children.length,10)
  el.home.onclick();assert.equal(el.zoom.textContent,'100%')
  const first=el.buttons.children[6],start=parseInt(first.style.left)
  const mouse={button:0,pointerId:1,target:el.stage,clientX:100,clientY:120,preventDefault:nop}
  el.stage.onpointerdown(mouse);el.stage.onpointermove({...mouse,clientX:103})
  assert.equal(parseInt(first.style.left),start)
  el.stage.onpointermove({...mouse,clientX:160});el.stage.onpointerup(mouse)
  assert.equal(parseInt(first.style.left),start+60)
  el.stage.onpointermove({...mouse,clientX:180});assert.equal(parseInt(first.style.left),start+60)
  let suppressed=false
  el.stage.listeners.click({...mouse,detail:1,stopPropagation:()=>suppressed=true});assert.ok(suppressed)
  el.stage.listeners.wheel({...mouse,deltaY:-90});assert.ok(parseInt(el.zoom.textContent)>100)
  el.zoom.onclick();assert.ok(parseInt(el.zoom.textContent)<50);el.zoom.onclick()
  el.mini.onpointerdown({...mouse,clientX:860,clientY:280});assert.equal(el.zone.value,'2')
  el.zone.value='3';el.zone.onchange();assert.equal(el.zone.value,'3')
  el.stage.onkeydown({...mouse,key:'Home'});assert.equal(el.zone.value,'0')
  el.toggle.onclick();assert.equal(el.dashboard.hidden,true);el.toggle.onclick()
  const v=new env.HubCamera.View(900,600)
  const point=v.toWorld(206,288);v.magnify(1.3,206,288)
  const after=v.toScreen(...point);assert.ok(Math.abs(after[0]-206)<=1&&Math.abs(after[1]-288)<=1)
  v.center(-5000,9999);assert.equal(v.tx,0);assert.ok(Math.abs(v.toScreen(0,env.HubWorld.height)[1]-600)<1)
  const journal=new env.HubLog.Journal(),a={id:'a',state:'blocked',title:'Test'}
  journal.observe('w',[a],100);journal.observe('w',[a],70100)
  assert.equal(env.HubLog.elapsed(a,70100),'набл. 1 мин');assert.equal(env.HubLog.group(a.state),'waiting')
  a.state='working';a.stateStartedAt=80000
  assert.equal(journal.observe('w',[a],90000).length,2);assert.equal(env.HubLog.elapsed(a,200000),'2 мин')
  for(let i=0;i<55;i++){a.title=String(i);journal.observe('w',[a],91000+i)}
  assert.equal(journal.observe('w',[],95000).length,50)
  assert.equal(journal.observe('r',[],95000).length,0)
  assert.ok(queue.size);document.hidden=true;events.visibilitychange();assert.equal(queue.size,0)
  document.hidden=false;events.visibilitychange();assert.ok(queue.size)
  el.speed.value='0';el.speed.onchange();assert.equal(queue.size,0)
  nav[3].onclick();assert.equal(el.zone.children[0].text,'Центр управления')
  el.buttons.children[1].onclick();assert.equal(el.look.value,'111120')
  el.random.onclick();assert.match(el.look.value,/^[0-5]{4}[0-9][0-3]$/)
  el.nickname.value='Маг';el.taskName.value='Карта';el.state.value='done';el.profile.onsubmit(submit)
  assert.equal(el.buttons.children[1].children[0].textContent,'Маг')
  assert.equal(el.buttons.children[1].dataset.state,'done')
  assert.equal(el.done.textContent,2)
  el.rooms.onchange({target:{value:'meridian'}});assert.equal(el.crew.children.length,10)
  assert.equal(el.waiting.textContent,1)
  el.rooms.onchange({target:{value:'caravel'}});assert.equal(el.crew.children.length,10)
  assert.equal(el.zone.children[0].text,'Центр управления')
  el.rooms.onchange({target:{value:'+'}});el.roomName.value='Test';el.location.value='cave';el.create.onsubmit(submit)
  assert.equal(el.zone.children[0].text,'Святилище')
  for(let i=0;i<16;i++){el.add.onclick();el.profile.onsubmit(submit)}
  assert.equal(el.crew.children.length,23);assert.equal(el.buttons.children.length,5)
  el.prev.onclick();assert.equal(el.buttons.children.length,20)
  el.crew.children[22].children[0].onclick();assert.equal(el.buttons.children.length,5)
  await new Promise(setImmediate)
  const reloaded=await boot(null,store)
  assert.equal(reloaded.el.size.textContent,23)
  const subscriptions={},calls=[]
  const room={workspaceId:'W',displayName:'Project'},agent={terminalId:'T',agent:'Codex',state:'working',title:'[look:532511] Analyse'}
  const orca={on:(event,fn)=>subscriptions[event]=fn,host:{call:async(method,params)=>{
    calls.push(method)
    return {'workspace.readContext':room,'agents.list':{agents:[agent]},'storage.get':{value:null},'storage.set':{ok:true}}[method]
  }}}
  agent.model='gpt-6.3-astra';agent.effort='medium'
  agent.note='Запускаю последние тесты. Пока они идут, пишу документацию.'
  const live=await boot(orca)
  assert.equal(live.el.speech.textContent,agent.note)
  live.el.zoom.onclick();assert.equal(live.el.speech.hidden,false)
  live.el.speech.onclick();assert.equal(live.el.excerptBody.textContent,agent.note);live.el.excerpt.close()
  live.el.talk.onclick();assert.equal(live.el.speech.hidden,true)
  live.el.talk.onclick();live.el.home.onclick()
  // A line on screen can be read to the end, then only the newest one follows.
  let clock=performance.now()
  const said=()=>live.el.speech.hidden?'':live.el.speech.textContent
  const wait=s=>{for(const end=clock+s*1000;clock<end;){clock+=100;[...live.queue].filter(([,ms])=>ms<=100).forEach(([fn])=>{live.queue.delete(fn);fn()})}}
  const tell=async note=>{agent.note=note;live.el.refresh.onclick();await settle()}
  live.env.performance={now:()=>clock}
  await settle();wait(1)
  const opening=agent.note
  assert.equal(said(),opening)
  wait(2);await tell('Собираю отчёт.');wait(3);assert.equal(said(),opening)
  await tell('Проверяю ссылки.');wait(2);assert.equal(said(),opening)
  wait(3);assert.equal(said(),'Проверяю ссылки.')
  wait(13);assert.equal(said(),'')
  // A rare voice keeps its pause when the waiting line is replaced, and a new pace counts at once.
  const pace=v=>{live.el.cadence.value=v;live.el.cadence.onchange()}
  pace('60');await tell('Правлю стили.');wait(3);assert.equal(said(),'')
  await tell('Обновляю словарь.');wait(2);assert.equal(said(),'');wait(18);assert.equal(said(),'')
  pace('25');wait(6);assert.equal(said(),'Обновляю словарь.')
  pace('0')
  assert.equal(live.el.size.textContent,1)
  live.el.crew.children[0].children[1].children.at(-1).onclick()
  assert.equal(live.el.look.value,'532511');assert.equal(live.el.statusLabel.hidden,true)
  const metadata=()=>[live.el.model.placeholder,live.el.effort.placeholder,live.el.model.value,live.el.effort.value]
  assert.deepEqual(metadata(),['GPT-6.3 Astra','medium','',''])
  live.el.profile.onsubmit(submit)
  agent.model='claude-opus-5-6';agent.effort='xhigh'
  live.el.refresh.onclick();await settle()
  live.el.buttons.children[0].onclick()
  assert.deepEqual(metadata(),['Opus 5.6','xhigh','',''])
  live.el.model.value='Backup'
  live.el.profile.onsubmit(submit)
  delete agent.model;delete agent.effort
  live.el.refresh.onclick();await settle()
  live.el.buttons.children[0].onclick()
  assert.deepEqual(metadata(),['Not set','Not set','Backup',''])
  live.el.editor.close()
  const emit=subscriptions['agent.status.changed']
  emit({workspaceId:'irrelevant',terminalId:'T',state:'done'})
  assert.equal(live.el.buttons.children[0].dataset.state,'working')
  emit({workspaceId:'W',terminalId:'T',state:'waiting'})
  assert.equal(live.el.buttons.children[0].dataset.state,'waiting')
  assert.equal(live.el.waiting.textContent,1)
  assert.match(live.el.crew.children[0].children[0].children[1].children[3].children[1].textContent,/obs\./)
  // The switch translates our own strings only. Orca titles and names stay as sent.
  const liveRow=()=>live.el.crew.children[0].children[0].children[1].children
  agent.title='Сборка клиента';emit({workspaceId:'W',terminalId:'T',state:'working',title:agent.title})
  live.el.lang.value='en';live.el.lang.onchange()
  assert.equal(liveRow()[1].textContent,'Сборка клиента')
  assert.equal(liveRow()[3].children[0].textContent,'Working')
  assert.equal(live.el.rooms.children[0].text,'Project')
  live.el.lang.value='ru';live.el.lang.onchange()
  assert.equal(liveRow()[3].children[0].textContent,'Работает')
  live.el.demo.onclick();assert.equal(live.el.size.textContent,10)
  assert.ok(calls.every(c=>['workspace.readContext','agents.list','plugin.request','storage.get','storage.set'].includes(c)))
  assert.match(live.el.notice.textContent,/^$|открытая ветка/)
  await workplace()
  await grouped();await strict()
  await signs()
  const packed=fs.readFileSync(path.resolve(panel,'../../camerata.html'),'utf8')
  const inline=[...packed.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n')
  assert.equal(inline,source,'Rebuild the standalone file with node scripts/pack.cjs')
  const demo=await boot(null,{},inline)
  demo.el.rooms.onchange({target:{value:'vault'}})
  assert.equal(demo.el.size.textContent,20)
  demo.el.crew.children[0].children[0].onclick()
  assert.equal(demo.el.zone.value,'0')
  // Ten clickable places: team board, gate, orrery, bellows, cat, two clearings, trophies, the map and the bell of the desk. Static mode only explains itself.
  const pack=await boot(null,{},inline),spots=pack.el.stage.children.filter(e=>e.className==='hotspot')
  pack.el.lang.value='ru';pack.el.lang.onchange()
  assert.equal(spots.length,11)
  spots[8].onclick();assert.equal(pack.el.directory.open,true);assert.equal(pack.el.agentCards.children.length,12)
  pack.el.findAgent.value='zzzzxyz';pack.el.findAgent.oninput();assert.equal(pack.el.agentCards.children.length,0)
  pack.el.directory.close()
  assert.deepEqual(spots.map(e=>e.title),['Рассмотреть доску команды','Впустить листья','Раскрутить планеты','Раздуть огонь','Погладить кота','Оставить ягоды','Оставить ягоды','Полка трофеев','Архив агентов','Карта пяти зон','Ждут тебя: Ива'])
  // The large board shows the whole team, ties the strings and leads back to the map.
  spots[0].onclick();assert.equal(pack.el.plan.open,true)
  const notes=[...pack.el.chiefs.children,...pack.el.lanes.children.flatMap(lane=>lane.children.filter(e=>/^note/.test(e.className)))]
  assert.equal(notes.length,pack.el.size.textContent);assert.ok(pack.el.insights.children.length>=4)
  notes[2].onpointerenter();notes[2].onpointerleave();notes[2].onclick();assert.equal(pack.el.plan.open,false)
  pack.el.zoom.onclick();assert.ok(spots.every(e=>e.hidden));pack.el.zoom.onclick();assert.equal(spots[0].hidden,false)
  spots[7].onclick();assert.equal(pack.el.cabinet.open,true);assert.equal(pack.el.honours.children.length,14);pack.el.cabinet.close()
  spots.slice(0,7).forEach(e=>e.onclick());assert.equal(pack.el.sceneNote.hidden,true)
  // The bellows stand in the guild only, so other themes put this target on the fireplace.
  const firePlace=region=>{pack.nav[region].onclick();pack.el.zone.value='1';pack.el.zone.onchange();return spots[3].style.transform}
  assert.equal(firePlace(0),firePlace(1));assert.notEqual(firePlace(1),firePlace(2));assert.equal(firePlace(2),firePlace(3));pack.nav[0].onclick()
  pack.el.lang.value='en';pack.el.lang.onchange()
  assert.equal(pack.el.rooms.children[0].text,'Caravel');assert.equal(spots[4].title,'Pet the cat');assert.equal(spots[0].title,'Look at the team board')
  assert.equal(pack.el.buttons.children[1].children[0].textContent,'Luna')
  pack.el.speed.value='0';pack.el.speed.onchange();spots[2].onclick()
  assert.equal(pack.el.sceneNote.hidden,false);assert.equal(pack.el.sceneNote.textContent,'Select a frame rate')
  // Every interface string and sample line has an English entry.
  const text=pack.env.GuildText,cyrillic=/[А-Яа-яЁё]/,skip=['Язык / Language','Русский / English']
  const strings=[...html.matchAll(/(?:title|aria-label|placeholder)="([^"]+)"|>([^<]+)</g)].map(m=>m[1]||m[2])
  for(const m of fs.readFileSync(panel+'/main.js','utf8').matchAll(/tr\('([^']+)'\)/g))strings.push(m[1])
  assert.deepEqual(strings.filter(s=>cyrillic.test(s)&&!skip.includes(s)&&cyrillic.test(text.t(s))),[])
  pack.el.lang.value='fr';pack.el.lang.onchange()
  assert.deepEqual(strings.filter(s=>cyrillic.test(s)&&!skip.includes(s)&&cyrillic.test(text.t(s))),[])
  assert.equal(pack.el.zone.children[6].text,'Archives stellaires')
  pack.el.lang.value='en';pack.el.lang.onchange()
  assert.equal(pack.el.zone.children.length,12)
  assert.equal(pack.el.zone.children[5].text,'Kitchen')
  assert.equal(pack.el.zone.children[6].text,'Star archive')
  pack.el.zone.value='5';pack.el.zone.onchange();assert.equal(pack.el.zone.value,'5')
  pack.el.zone.value='9';pack.el.zone.onchange();assert.equal(pack.el.zone.value,'9')
  const routes=vm.runInNewContext('Atelier',demo.env)
  const walker={id:'demo-4',slot:3,state:'done'}
  routes.advance(walker,0,0)
  for(let i=1;i<=180;i++)routes.advance(walker,i/12,1/12)
  assert.equal(demo.env.HubWorld.zone(walker.x,walker.y),1)
  for(let i=181;i<=330;i++)routes.advance(walker,i/12,1/12)
  assert.equal(demo.env.HubWorld.zone(walker.x,walker.y),0)
  const field=demo.env.GuildFauna
  assert.equal(field.species.length,72)
  assert.equal(new Set(field.species).size,72)
  for(const k of field.species){
    assert.ok(field.names[k]?.[0]&&field.names[k]?.[1]&&field.hint(k))
    assert.ok(field.habitat(k).every(Number.isFinite))
  }
  demo.el.fieldBook.onclick()
  assert.equal(demo.el.guide.open,true)
  assert.equal(demo.el.samples.children.length,8)
  demo.el.later.onclick();assert.equal(demo.el.folio.textContent,'2 / 5')
  demo.el.biomes.children[2].onclick()
  assert.equal(demo.el.samples.children[0].children[1].textContent,'Duck')
  demo.el.samples.children[0].onclick();assert.equal(demo.el.guide.open,false)
  assert.equal(demo.el.zone.value,'9')
  const sound=new demo.env.GuildSound()
  const param={setValueAtTime:nop,exponentialRampToValueAtTime:nop,setTargetAtTime:nop}
  const layer=()=>({gain:{...param},frequency:{...param},start:nop,stop:nop,connect:v=>v})
  const statuses=[]
  demo.env.window.AudioContext=class {
    sampleRate=16000
    currentTime=0
    createBuffer(){return {getChannelData:()=>new Float32Array(48)}}
    createGain=layer
    createBufferSource=layer
    createBiquadFilter=layer
    createOscillator=layer
    suspend(){statuses.push(this.state='suspended')}
    resume(){statuses.push(this.state='running')}
    close(){statuses.push(this.state='closed')}
  }
  assert.equal(sound.playing,false)
  await sound.toggle()
  sound.update(new demo.env.GuildWeather.Sky(),{x:742,y:592},3)
  sound.accent('tea');sound.pause();sound.resume();sound.close()
  assert.deepEqual(statuses,['running','suspended','running','closed'])
  const helpers=demo.env.Hall
  const members=helpers.roster(helpers.demoRooms()[0],{})
  const cook=members.find(a=>a.slot===8),keeper=members.find(a=>a.slot===10)
  assert.equal(cook.job,6);assert.equal(keeper.job,7)
  const routines=new Set()
  demo.env.GuildPaths.shuffle(1) // reproducible guest visits, including a meal and a reading break
  for(let i=0;i<12*250;i++)for(const a of members){
    routes.advance(a,i/12,1/12)
    if(!a.walking)routines.add(a.dest.activity)
  }
  for(const activity of ['chop','saute','stir','index','chart','shelf','read','taste'])assert.ok(routines.has(activity),activity)
  assert.equal(cook.state,'working')
  const links=helpers.normalize([{sessionId:'P',paneKey:'p'},{sessionId:'C',parentPaneKey:'p',state:'working',title:'test'},{sessionId:'D',parentPaneKey:'p',state:'working',title:'make'}])
  const linked=helpers.roster({agents:links},{}),council=new demo.env.GuildLife.Scene()
  assert.deepEqual(Array.from(linked,a=>a.role),['lead','aide',undefined])
  council.observe(linked,linked,false,0)
  council.step(linked,30,0,always,true)
  assert.ok(!council.mail)
  linked[2].title='New job'
  council.observe(linked,linked,false,31)
  council.step(linked,31,0,always,true)
  assert.equal(council.mail.id,'D');assert.equal(council.mail.back,false)
  linked[2].state='done';council.observe(linked,linked,false,32)
  council.step(linked,37,0,always,true);assert.equal(council.mail.back,true)
  council.step(linked,43,0,always,true);assert.equal(council.stamps,1)
  const {plan:phase,CYCLE}=demo.env.GuildWeather
  assert.equal(CYCLE,1800)
  for(const [sec,mood] of [[0,'dusk'],[400,'night'],[930,'dawn'],[1200,'day'],[1800,'dusk']])
    assert.equal(phase(sec).mood,mood)
  for(const z of ['10','11']){
    pack.el.zone.value=z;pack.el.zone.onchange()
    assert.equal(pack.el.zone.value,z)
  }
  const sky=new demo.env.GuildWeather.Sky()
  Object.assign(sky,{from:'rain',mood:'night',start:10,old:{}})
  assert.equal(sky.weight('night',11),.5);sky.finish();assert.equal(sky.weight('rain',12),0)
  assert.equal(new Set(demo.env.GuildFauna.species).size,72)
  for(const role of ['lead','aide'])assert.equal(members.filter(a=>a.role===role).length,1)
  for(let i=0;i<10;i++)assert.equal(helpers.decode('2030'+i+'0').extra,i)
  console.log('Camera, drag, minimap, dashboard, journal, demo, appearance, pages, persistence, visibility and Orca events OK')
}
// A test that waits for something that never comes ends the process quietly: that is a failure too.
process.exitCode=1
main().then(()=>{process.exitCode=0},e=>console.error(e))
