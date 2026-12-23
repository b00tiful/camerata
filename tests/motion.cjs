// A frozen scene must be repeatable. Each mechanical part and each flame
// must produce a different sprite as the animation clock advances.
const assert=require('node:assert/strict')
require('../plugin/panel/world.js')
require('../plugin/panel/paths.js')
require('../plugin/panel/life.js')
require('../plugin/panel/motion.js')
const all={covers:()=>true}
function frame(t,region,view=all){
  const queue=[],objects=[]
  const kit={local(x,y,s,a,fn){objects.push([x,y]);fn()},grid(x,y,fn){fn()}}
  for(const name of ['r','circle','pill','line'])kit[name]=(...args)=>{
    assert.ok(args.filter(n=>typeof n==='number').every(Number.isFinite))
    objects.at(-1).push([name,...args])
  }
  GuildMotion.enqueue(queue,kit,view,t,region)
  for(const [,draw] of queue)draw()
  return objects
}
for(const region of ['guild','cave','lab','vesper']){
  HubWorld.create(null,region)
  const first=frame(1,region),next=frame(1.37,region)
  assert.deepEqual(frame(1,region),first)
  assert.deepEqual(frame(1,region,{covers:()=>false}),[])
  assert.ok(first.length>1)
  first.forEach((sprite,i)=>assert.notDeepEqual(sprite,next[i],region+' at '+sprite.slice(0,2)))
  for(const desk of [0,1]){
    const actor={x:760,y:580,walking:true}
    const trip=t=>GuildLife.library(actor,t,'break',desk,[actor])
    actor.dest=trip(0)
    assert.equal(actor.dest.activity,'browse')
    assert.equal(trip(12),actor.dest)
    actor.walking=false
    actor.gait.here=12
    assert.equal(trip(14),actor.dest)
    const seat=trip(15)
    assert.equal(seat.activity,'read')
    assert.ok(GuildPaths.free(seat.x,seat.y))
    assert.equal(trip(16),seat)
    assert.equal(GuildLife.library(actor,18,'next',desk,[actor]).activity,'browse')
  }
}
console.log('Clocks, flames, lab animation and shelf-to-desk visits OK')

// The arch answers a click in its own way on every map, and so does the frame round a thing under the pointer.
require('../plugin/panel/touch.js')
function touched(paint){
  const marks=[],queue=[],kit={grid(x,y,fn){assert.ok(Number.isFinite(x)&&Number.isFinite(y),'Place '+[x,y]);marks.push([x,y]);fn()}}
  for(const name of ['r','circle'])kit[name]=(...args)=>{
    assert.ok(args.filter(n=>typeof n==='number').every(Number.isFinite),name+' '+args)
    for(const c of args.filter(n=>typeof n==='string'))assert.match(c,/^#[0-9a-f]{6}([0-9a-f]{2})?$/i)
    marks.push([name,...args])
  }
  paint(kit,queue);for(const [y,draw] of queue){assert.ok(Number.isFinite(y));draw()}
  return JSON.stringify(marks)
}
const shows=['vesper','cave','lab'].map(region=>{
  let all='';for(let f=.1;f<8;f+=.3)all+=touched((kit,queue)=>GuildTouch.show(kit,f,region,queue))
  assert.ok(all.length>5000,region);assert.equal(touched((kit,queue)=>GuildTouch.show(kit,8.1,region,queue)),'[]','The show ends')
  return all
})
assert.equal(new Set(shows).size,3)
for(const key of ['board','desk','trophies','directory','gust','spin','bell']){
  const frames=['guild','vesper','cave','lab'].map(region=>touched(kit=>GuildTouch.aim(kit,{key,at:[640,320,30]},2,region)))
  assert.equal(new Set(frames).size,4,'A frame of its own per map: '+key)
}
console.log('Arch shows and pointer frames OK')

require('../plugin/panel/creatures.js')
for(const kind of GuildFauna.species){
  for(let i=0;i<64;i++){
    const t=i*.067
    let left=0,top=0,zoom=1,count=0
    const ctx={
      clearRect(){},save(){},restore(){},
      translate(x,y){left=x;top=y},
      scale(x,y){assert.equal(x,y);assert.ok(Number.isInteger(x));zoom=x},
      fillRect(x,y,w,h){
        assert.ok([x,y,w,h].every(Number.isFinite),kind)
        assert.ok(left+x*zoom>=0&&left+(x+w)*zoom<=104,kind+' width')
        assert.ok(top+y*zoom>=0&&top+(y+h)*zoom<=74,kind+' height')
        count++
      }
    }
    GuildFauna.portrait(ctx,kind,t)
    assert.ok(count>10,kind)
  }
}
console.log('All '+GuildFauna.species.length+' field guide portraits fit the cards')

// Animals of a map visit it many times more often than the other maps, and none of them is never seen at home.
const homes=['guild','vesper','cave','lab'],visits={}
for(const region of homes){
  const seen=visits[region]={}
  for(const [what,all] of [['meadow',3000],['play',3000],['air',3000],['river',3000]])
    for(let n=0;n<all;n++)for(const kind of new Set(GuildFauna.guests(region,what,n)))seen[kind]=(seen[kind]||0)+1
  for(const kind of Object.keys(seen))assert.ok(GuildFauna.species.includes(kind),kind)
}
for(const kind of GuildFauna.natives){
  const counts=homes.map(region=>visits[region][kind]||0).sort((a,b)=>b-a)
  assert.ok(counts[0]>250,kind+' is rare at home: '+counts)
  assert.ok(counts[0]>counts[1]*5,kind+' has no home: '+counts)
  assert.ok(counts[1]>0,kind+' never travels: '+counts)
}
assert.equal(GuildFauna.natives.length,16)
console.log('Native animals keep to their own maps')
