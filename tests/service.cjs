const assert=require('node:assert/strict')
for(const name of ['world','paths','service'])require('../plugin/panel/'+name+'.js')
for(const region of ['guild','cave','lab','vesper']){
  HubWorld.create(null,region)
  GuildPaths.shuffle(33)
  const f=new GuildService.Fleet(),lead={id:'lead',state:'working',pinned:true,x:733,y:507}
  const guests=[lead,{id:'cook',x:208,y:655},{id:'reader',x:1326,y:630},{id:'garden',x:536,y:922}]
  const scene={lead,folk:{people:[{kind:'keeper',x:1180,y:518}]}}
  const offers=new Set(),modes=f.bots.map(()=>new Set()),served=new Set(),drinks=new Set()
  let last,offline=0,pile=0,clean=false,catchCount=0,still=0,fastest=0,thrown=0
  const before=f.bots.map(()=>null)
  for(let i=1;i<=12*1200;i++){
    const t=i/12
    f.step(scene,guests,t,1/12)
    if(scene.refreshment&&last!==scene.refreshment){
      last=scene.refreshment
      served.add(last.id);drinks.add(last.coffee);offers.add(last.accept)
    }
    const bin=f.bots[2],floor=f.papers.filter(p=>!p.into)
    pile=Math.max(pile,floor.length)
    if(pile>1&&!floor.length)clean=true
    // A throw ends in the bin. Only while it is away to charge does paper reach the floor.
    for(const p of f.papers)if(p.at===t){thrown++;assert.equal(!p.into,['home','charge'].includes(bin.mode),region+' '+bin.mode);if(p.into)assert.ok(Math.hypot(p.x-bin.x,p.y+33-bin.y)<1)}
    if(f.papers.some(p=>p.into))assert.ok(bin.mode==='wait'&&!bin.path.length,'The bin stands still under the paper')
    if(f.bots[0].mode==='charge'&&f.bots[1].mode==='charge')offline++
    for(const b of f.bots){
      modes[b.index].add(b.mode)
      const old=before[b.index],speed=old?Math.hypot(b.x-old[0],b.y-old[1])*12:0
      before[b.index]=[b.x,b.y];fastest=Math.max(fastest,speed);if(b.index===2&&!speed)still++
      assert.ok(b.charge>=0&&b.charge<=100)
      assert.ok(b.y<748&&b.y>=396&&b.x>=38&&b.x<1498,'Indoor only')
      assert.ok(GuildPaths.free(b.x,b.y,f.map),'Obstacle '+region+' '+[b.index,b.x,b.y,b.mode])
      if(b.mode==='catch'&&b.at===t){catchCount++;assert.equal(b.lid,1,'The lid stands open for the paper')}
    }
  }
  console.log(region,[...served],modes.map(m=>[...m]),{offline,pile,clean,thrown,catchCount,still:Math.round(still/144)+'%',fastest:Math.round(fastest)})
  assert.deepEqual(offers,new Set([true,false]))
  assert.deepEqual(drinks,new Set([true,false]))
  assert.deepEqual(served,new Set(['lead','cook','reader','npc:keeper']))
  assert.ok(modes.every(s=>s.has('charge'))&&modes.slice(0,2).every(s=>s.has('offer')&&s.has('brew')))
  assert.ok(clean&&catchCount>12)
  // The room stays calm: nobody rolls faster than people walk, and the collector mostly rests.
  assert.ok(fastest<70&&still>12*1200*.85,'Too lively: '+[fastest,still])
  // The station is off the way: it stands at the wall, and there is floor in front of it.
  for(const x of [900,1000,1064])assert.ok(GuildPaths.free(x,565,f.map),'The way to the archive is free')
}
