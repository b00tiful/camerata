// Boats keep to open water, and nothing on any map stands in anything else. One process per theme, side by side:
//   node tests/scenery.cjs          all four themes in parallel
//   node tests/scenery.cjs cave     one of them
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path')
const panel=path.join(__dirname,'../plugin/panel'),env={performance,console};env.globalThis=env;vm.createContext(env)
vm.runInContext(['model','world','paths','service','life','weather','creatures','boats'].map(n=>fs.readFileSync(panel+'/'+n+'.js','utf8')).join('\n'),env)
const {HubWorld:world,GuildFleet:fleet,GuildFauna:fauna}=env
// Every animal in every light: real colours, whole numbers, and a ground line to be sorted by.
function menagerie(region,id){
  let marks=0;const alpha={globalAlpha:1}
  const g=new Proxy(alpha,{get:(o,k)=>k==='fillRect'?(...n)=>{marks++;assert.ok(n.every(Number.isFinite),region+' '+n)}:k in o?o[k]:k==='drawImage'?undefined:()=>{},
    set:(o,k,v)=>{if(k==='fillStyle')assert.match(String(v),/^#[0-9a-f]{6}([0-9a-f]{2})?$/);if(k==='globalAlpha')assert.ok(Number.isFinite(v));o[k]=v;return true}})
  const kit={g:()=>g},view={covers:()=>true,scale:2,x:768,y:1000,toWorld:()=>[0,0]}
  for(const light of ['dusk','night','rain']){
    const sky={weight:k=>k===light?1:0,look:()=>light}
    const scene={sky},frame=(t,who)=>{
      try{
        fauna.below(kit,view,t,region,scene)
        for(const [line,show] of fauna.layers(kit,scene,t,region,view)){assert.ok(line>100&&line<1152,who+' stands at '+line);show()}
        fauna.above(kit,view,t,region,scene)
      }catch(e){e.message=`${region} ${light} ${who} at ${t}: ${e.message}`;throw e}
    }
    for(let t=0;t<200;t+=1.7)frame(t,'the wild')
    for(const k of fauna.species){marks=0;for(let i=0;i<9;i++){scene.guest={k,x:300,y:190,at:0};frame(.4+i*.57,k)}assert.ok(marks>100,k+' is not seen')}
    scene.guest=null
    for(const kind of ['bird','owl','moth'])for(let t=0;t<22;t+=.8)fauna.perch(g,view,t,[531,111,kind],0,light==='night'?1:0,region,sky)
    for(let q=-1;q<=1;q+=.25)fauna.leap(g,600,1010,q,q+3,sky)
  }
}
// Feet stay on open grass: nothing is painted under them or right below, so nobody stands on a parasol.
function pasture(region){
  const {anchors}=world,{w,foot}=anchors.depth,at=(x,y)=>foot[(y>>1)*w+(x>>1)],real=env.GuildPaths.behind
  assert.ok(at(anchors.sites.deck[0][0]+35,anchors.sites.deck[0][1]-60)>anchors.sites.deck[0][1]-20,region+': the roof on the deck has no ground line')
  let steps=0,who='';const g=new Proxy({globalAlpha:1},{get:(o,k)=>k in o?o[k]:k==='drawImage'?undefined:()=>{},set:(o,k,v)=>{o[k]=v;return true}})
  env.GuildPaths.behind=(c,x,y)=>{
    steps++;x=Math.round(x);
    for(let u=-6;u<=6;u+=2)for(let v=-3;v<=8;v++)assert.equal(at(x+u,y+v),0,`${region}: ${who} stands on something at ${x},${y}`)
    assert.equal(anchors.cover(x,y),'ground',`${region}: ${who} left the grass at ${x},${y}`);return false}
  const kit={g:()=>g},view={covers:()=>true,scale:2,x:768,y:1000,toWorld:()=>[0,0]},[mx,my]=anchors.meadows[2]
  for(const light of ['dusk','night','rain'])for(let t=0;t<900;t+=1.3){
    const scene={sky:{weight:k=>k===light?1:0,look:()=>light}},n=Math.floor(t/60)
    if(n%3===1)scene.feed=scene.play=n*60+20
    if(n%3===2){scene.forage={x:mx,y:my+6,at:n*60+9,time:9};scene.treat={x:340,at:n*60+30,time:6}}
    const k=fauna.species[Math.floor(t/14)%fauna.species.length],[x,y]=fauna.habitat(k);scene.guest={k,x,y,at:Math.floor(t/14)*14}
    who=light+' at '+t.toFixed(1);for(const [,show] of fauna.layers(kit,scene,t,region,view))show()
  }
  env.GuildPaths.behind=real;assert.ok(steps>6000,region+' '+steps)
  // People may pass behind a crown or a roof, but they never stop there. A fence in front is all right.
  for(let y=804;y<940;y+=8)for(let x=4;x<1536;x+=8)if(env.GuildPaths.free(x,y))assert.ok([-4,-2,0,2,4].filter(u=>at(x+u,y)>y+24).length<3,`${region}: a place to stand behind something at ${x},${y}`)
}
// Half widths of what was placed by hand.
const wide={bench:22,tent:32,hay:15,sign:12,cart:17,cottage:40,scarecrow:14,statue:12,birdbath:13,well:26,easel:15}
const themes=['guild','vesper','cave','lab'],theme=process.argv[2]
if(!theme)Promise.all(themes.map(name=>new Promise(done=>require('node:child_process').spawn(process.execPath,[__filename,name],{stdio:'inherit'}).on('exit',done))))
  .then(codes=>{process.exitCode=codes.every(c=>c===0)?0:1})
else for(const region of themes.filter(name=>name===theme||assert.ok(themes.includes(theme),theme))){
  world.create(null,region,'dusk')
  const id={cave:1,lab:2}[region]||0,{anchors}=world,boats=anchors.sites.boat
  assert.ok(boats.some(b=>b[2]===2&&b[3])&&boats.some(b=>!b[3]),region+' has a sail and a boat at its buoy')
  const sides=new Set()
  for(let t=0;t<620;t+=.4){
    const birds=fauna.family(t,id)
    for(const b of boats){
      const p=fleet.at(b,t);sides.add(Math.sign(p.turn))
      assert.ok(Number.isInteger(p.x)&&Number.isInteger(p.y),'Whole pixels')
      assert.ok(Math.abs(p.x-b[0])<=(b[3]||2)&&Math.abs(p.y-b[1])<=4)
      if(b[3]&&Math.abs(p.go)>.3)assert.ok(p.go*p.turn<0,'The bow leads, the boom trails')
      const [top,low]=anchors.riverAt(p.x);assert.ok(p.y-12>top&&p.y+3<low,region+' aground at '+[p.x,p.y])
      for(let u=-34;u<=34;u+=4)for(let v=-10;v<=2;v+=3)assert.ok(!anchors.deckAt(p.x+u,p.y+v),region+' boat in a pier at '+[p.x,p.y])
      for(const q of birds)if(!q.hidden)assert.ok(Math.abs(q.x-p.x)>30||Math.abs(q.y-p.y)>5,region+' '+q.k+' in a boat')
      for(const q of boats)if(q!==b){const o=fleet.at(q,t);assert.ok(Math.abs(o.x-p.x)>74||Math.abs(o.y-p.y)>16,'Boats touch')}
    }
  }
  assert.equal(sides.size>=2,true,'The sail comes about')
  // The painter gives every part in every light, and the cloth moves with the breath.
  const sail=boats.find(b=>b[2]===2),area=px=>px.reduce((n,c)=>n+(c>>>24>0),0),rig=(w,s=1,m='dusk')=>world.craft(region,'map',sail,'rig',w,s,m)
  assert.ok(area(world.craft(region,'map',sail,'hull',0,1,'dusk'))>700&&area(rig(0))>1200)
  assert.notDeepEqual(rig(0),rig(2));assert.notDeepEqual(rig(0),rig(0,1,'night'));assert.ok(area(rig(0,.2))<area(rig(0))*.85,'The mainsail narrows in a turn')
  assert.equal(world.craft(region==='lab'?'guild':'lab','map',sail,'hull',0,1,'dusk'),null)

  menagerie(region,id)
  pasture(region)
  let checked=0
  const look=(name,sites)=>{
    const trees=sites.tree||[],small=['bush','rock','bloom','toadstool'].flatMap(k=>(sites[k]||[]).map(s=>[k,...s]))
    for(const [kind,half] of Object.entries(wide))for(const [x,y] of sites[kind]||[]){
      checked++
      for(const [a,b] of trees)assert.ok(Math.abs(b-y)>=8||Math.abs(a-x)>half+3,`${region} ${name}: a tree at ${a},${b} in ${kind} ${x},${y}`)
      if(kind!=='cottage')for(const [k,a,b] of small)assert.ok(Math.abs(b-y)>=6||Math.abs(a-x)>half,`${region} ${name}: ${k} at ${a},${b} in ${kind} ${x},${y}`)
    }
    // A willow shows its trunk: no other crown hangs in front of it.
    if(id!==1)for(const [x,y,v] of trees)if(v===7){checked++;for(const [a,b] of trees)assert.ok(b<=y||b-y>66||Math.abs(a-x)>26,`${region} ${name}: the willow at ${x},${y} is hidden by a tree at ${a},${b}`)}
  }
  look('map',anchors.sites)
  for(const name of ['low','aside','reef','deep']){const [,,w,h]=world.extent(name);for(const _ of world.bake(name,'dusk',new Uint32Array(w*h)));look(name,world.strip(name).own.sites)}
  // Sails cross the lake on one lane. No boat at anchor or on its own short way lies in it.
  for(const name of ['low','reef'])for(const [x,y,,r=0] of world.strip(name).own.sites.boat){
    checked++;for(let u=x-r-72;u<=x+r+72;u+=4)assert.ok(Math.abs(env.GuildWeather.fairway(u)+world.height-y)>=26,`${region} ${name}: the sail runs over the boat at ${x},${y}`)
  }
  assert.ok(checked>35,region+" "+checked)
  console.log(`${region}: boats and scenery OK · ${checked} places`)
}
