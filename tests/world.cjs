// Everyone who moves, checked against the floor plan. One process per theme, so they run side by side:
//   node tests/world.cjs            all three themes in parallel
//   node tests/world.cjs guild      one of them
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const {spawn}=require('node:child_process')
const themes=['guild','cave','lab','vesper'],theme=process.argv[2]
if(!theme){
  Promise.all(themes.map(name=>new Promise(done=>spawn(process.execPath,[__filename,name],{stdio:'inherit'}).on('exit',done))))
    .then(codes=>{process.exitCode=codes.every(c=>c===0)?0:1})
}else check(themes.indexOf(theme))

function check(id){
  const panel=path.join(__dirname,'../plugin/panel'),env={performance};env.globalThis=env;vm.createContext(env)
  const source=['model','world','paths','service','life','weather','creatures','curios','folk','motion','boats','touch','art'].map(n=>fs.readFileSync(panel+'/'+n+'.js','utf8')).join('\n')
  vm.runInContext(source+'\nglobalThis.Atelier=Atelier',env)
  const {HubWorld:world,GuildPaths:paths,GuildLife:life,GuildFauna:fauna,GuildFolk:folk,Hall,Atelier}=env
  world.create({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}},theme,'dusk')
  const speed=(effort,state='working')=>paths.tempo({slot:1,effort,state})
  assert.ok(speed('xhigh')>speed('high')&&speed('high')>speed('medium')&&speed('medium')>speed('low'))
  assert.ok(speed('xhigh','done')<speed('medium'))
  assert.equal(speed('constructor'),1)
  paths.shuffle([20,21,22,25][id]) // a day on which everybody gets round to every job
  const {anchors}=world,floor=(x,y)=>{const m=anchors.ground;return m.cost[Math.floor(y/m.size)*m.w+Math.floor(x/m.size)]},far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),always={covers:()=>true}

  // The floor has one piece: every place, bench and seat can be reached from the hall.
  for(const [x,y] of world.spots){
    const [u,v]=paths.settle(x,y);assert.ok(Math.hypot(u-x,v-y)<14,'Place '+[x,y])
    assert.ok(!paths.route(768,585,x,y).lost,'Way to '+[x,y])
  }
  for(const [x,y,w,h] of [anchors.command.desk])for(let i=0;i<w;i+=8)assert.ok(!paths.free(x+i,y+h/2),'The command desk is solid')

  // Things to touch: many kinds in every theme, each with an open place next to it.
  const things=env.GuildCurios.around(),flat=things.flat(),kindsOf=list=>new Set(list.map(c=>c.act))
  assert.ok(flat.length>50&&kindsOf(flat).size>=11,flat.length+' things, '+[...kindsOf(flat)].join())
  things.forEach((list,zone)=>assert.ok(kindsOf(list).size>=(zone===2?4:5),'Zone '+zone+': '+[...kindsOf(list)].join()))
  for(const c of flat){assert.ok(paths.free(...c.at),c.kind+' at '+c.at);assert.ok(!paths.route(768,585,...c.at).lost,'Way to '+c.kind)}
  for(const c of flat)for(const age of [0,.5,3.5,8]){const p=env.GuildCurios.pose(c,age,9-age,age,(c.look[0]-c.at[0])/1.35,(c.look[1]-c.at[1])/1.35);assert.ok(p&&[p.left,p.right].every(h=>!h||h.every(Number.isFinite)),c.act)}

  // A full room for twenty minutes: 18 agents, two leaders, four people of the hub and the robot.
  const actors=Hall.cast(Hall.demoRooms()[2],{}),scene=new life.Scene()
  scene.observe(actors,actors,true,0)
  const seen=new Map(),jobs=new Set(),touched=new Set(),starts=new Map()
  let walked=0,blocked=0,roofed=0,crossed=0,shared=0,fastest=0,longest=0,talks=0,turns=0
  const dt=1/12,share={place:0,zone:0,out:0},alone=new Map()
  for(let f=0;f<1200/dt;f++){
    const t=f*dt,crowd=[...actors,...scene.folk.people,scene.waiter]
    for(const a of actors){
      const before={x:a.x,y:a.y}
      Atelier.advance(a,t,dt,false,crowd)
      if(before.x!=null&&f)fastest=Math.max(fastest,far(a,before)/dt)
      assert.ok(!a.path.lost,'Lost on the way to '+JSON.stringify(a.dest))
      if(a.dest.activity&&!a.walking)(seen.get(a.slot)||seen.set(a.slot,new Set()).get(a.slot)).add(a.dest.thing?.act||a.dest.activity)
    }
    // Where a working agent spends its time, and whether its craft goes on without it.
    for(const a of actors)if(a.state==='working'&&!a.pinned&&t>30){
      const home=world.zone(...world.spots[a.slot]),[hx,hy]=Atelier.post(a),there=Math.hypot(a.x-hx,a.y-hy)<16
      share[a.vacant==null?'place':world.zone(a.x,a.y)===home?'zone':'out']+=dt
      if(a.slot!==8&&a.slot!==10)assert.equal(a.vacant==null,there&&!a.walking,a.slot+' at '+t)
      if(a.vacant!=null)alone.set(a.slot,(alone.get(a.slot)||0)+dt)
    }
    scene.step(actors,t,dt,always,false)
    for(const o of [...actors,...scene.folk.people]){
      if(!o.walking){starts.set(o,[o.x,o.y,t]);continue}
      walked++
      const [x,y,since]=starts.get(o)||[o.x,o.y,t],goal=o.dest?[o.dest.x,o.dest.y]:o.task.at
      longest=Math.max(longest,t-since)
      // The stage is open to the two leaders only, so for them just the furniture counts.
      // In the garden a way may lead behind a crown, but nobody passes behind the roof on the deck.
      if(!(o.pinned||o.y>=798?floor(o.x,o.y):paths.free(o.x,o.y))&&Math.hypot(o.x-x,o.y-y)>34&&Math.hypot(o.x-goal[0],o.y-goal[1])>34)blocked++
      for(const v of [0,6])if(o.y<936&&Math.abs(o.x-anchors.sites.deck[0][0]-34)<42&&anchors.depth.foot[(o.y+v>>1)*anchors.depth.w+(o.x>>1)]===anchors.sites.deck[0][1]-8){roofed++;break}
      if(crowd.some(b=>b!==o&&Math.hypot(b.x-o.x,(b.y-o.y)*1.6)<13))crossed++
      if(o.gait.hx&&Math.abs(o.gait.hx)<.95&&Math.abs(o.gait.hy)<.95)turns++
    }
    const still=[...actors,...scene.folk.people].filter(o=>!o.walking)
    still.forEach((a,i)=>{for(const b of still.slice(i+1))if(far(a,b)<20)shared+=dt})
    for(const o of scene.folk.people)if(o.kind==='keeper')assert.ok(o.x>1141&&o.x<1509&&o.y<766,'The keeper stays in the library: '+o.x+' '+o.y)
    for(const o of scene.folk.people){if(!o.walking){jobs.add(o.kind+' '+o.task.act);if(o.task.thing)touched.add(o.task.thing.act)};if(o.chat?.at===t)talks++}
  }
  if(process.env.SHOW)console.log([...seen].map(([k,v])=>k+': '+[...v].join(' ')).join('\n'),'\nfolk: '+[...touched].join(' '))
  const all=share.place+share.zone+share.out,part=k=>share[k]/all
  assert.ok(part('place')>.7&&part('place')<.82,'At the workplace '+part('place'))
  assert.ok(part('zone')>.12&&part('zone')<.23&&part('out')>.02&&part('out')<.1,'Own zone '+part('zone')+', elsewhere '+part('out'))
  assert.ok(alone.size>=actors.filter(a=>a.state==='working'&&!a.pinned).length,'Everybody leaves the craft running at times')
  assert.ok(walked>30000,'People walk: '+walked)
  assert.ok(blocked/walked<.0012&&!roofed,'Steps through furniture: '+blocked+', behind the parasol '+roofed+' of '+walked)
  assert.ok(crossed/walked<.03,'Steps through each other: '+crossed+' of '+walked)
  assert.ok(shared<25,'Seconds of two on one spot: '+shared)
  assert.ok(fastest<172&&longest<45,'Pace '+fastest+', longest walk '+longest)
  assert.ok(turns/walked>.25,'Ways are bent, not ruled: '+turns/walked)
  assert.ok(talks>=4,'People of the hub greet each other')
  // The upper places look through a telescope, and everybody has a real break somewhere else.
  const busy=slots=>slots.filter(s=>actors.find(a=>a.slot===s)?.state==='working')
  assert.ok(busy([9,14,15]).length&&busy([6,7,16,17]).length)
  const upper=busy([9,14,15]).map(slot=>seen.get(slot)||new Set())
  for(const acts of upper)assert.ok(acts.has('gaze')&&acts.has('globe'),[...acts].join())
  for(const a of actors)if(a.state==='working'&&!a.pinned)assert.ok(['read','coffee','notes','taste'].some(act=>seen.get(a.slot)?.has(act)),'Break of '+a.slot)
  for(const act of ['read','coffee','notes'])assert.ok([...seen.values()].some(acts=>acts.has(act)),act)
  assert.ok(busy([6,7,16,17]).filter(slot=>seen.get(slot)?.has('warm')).length>1,'The garden warms its hands at a fire')
  for(const act of ['gardener water','gardener trim','gardener feed','gardener deliver','lighter light','lighter sit','fisher fish','fisher toss','keeper write','keeper shelve','keeper pet'])
    assert.ok(jobs.has(act),act)
  assert.equal(folk.casts.length,4)
  // Everyone reaches for something, and the two leaders fill page after page of their board.
  const hands=new Set([...seen.values()].flatMap(acts=>[...acts]).filter(act=>env.GuildCurios.acts.includes(act)))
  assert.ok(hands.size>=10,'Touched by agents: '+[...hands].join());assert.ok(touched.size>=6,'Touched by the hub: '+[...touched].join())
  assert.ok([18,19].some(slot=>seen.get(slot)?.has('board'))&&scene.board.page>=4,'Pages '+scene.board?.page)

  // Chance: the same walk is never the same line twice, and another start gives another day.
  const one={seed:3,x:558,y:560},ways=new Set()
  for(let i=0;i<8;i++)ways.add(JSON.stringify(paths.stroll(one,1280,579).map(p=>p.map(Math.round))))
  assert.ok(ways.size>6)
  const day=()=>{let s='';for(let t=0;t<600;t+=1)s+=life.visit({state:'working',slot:14,job:2},t)?.activity?.[0]||'.';return s}
  const first=day();assert.equal(first,day());paths.shuffle(99);assert.notEqual(first,day())
  assert.equal(life.visit({state:'waiting',slot:14,job:2},40),undefined)

  // Work time goes forward without jumps, whatever its rhythm.
  let last=paths.pulse(0,5).t,idle=0
  for(let t=.05;t<300;t+=.05){const p=paths.pulse(t,5);assert.ok(p.t>=last-1e-9&&p.t-last<.16,'Rhythm at '+t);last=p.t;idle+=p.idle}
  assert.ok(idle>20)

  // Birds keep clear of piers, boats and of each other. Only the bridge covers them.
  const kinds=new Set()
  for(let t=0;t<500;t+=.2){
    const birds=fauna.family(t,id);kinds.add(birds[0].k)
    birds.forEach((b,i)=>{
      if(Math.abs(b.x-768)>84)for(let u=-14;u<=14;u+=4)for(let v=-11;v<=3;v+=2)assert.ok(!anchors.deckAt(Math.round(b.x+u),Math.round(b.y+v)),b.k+' at '+[b.x,b.y])
      if(i&&!b.hidden&&!birds[i-1].hidden)assert.ok(Math.hypot(b.x-birds[i-1].x,(b.y-birds[i-1].y)*1.6)>13,b.k+' too close')
    })
  }
  assert.equal(kinds.size,3)
  console.log(theme+': floor, walks, errands, people of the hub and birds OK · '+walked+' steps, '+blocked+' on furniture, '+crossed+' crossings · '+['place','zone','out'].map(k=>k+' '+Math.round(part(k)*100)+'%').join(', '))
}
