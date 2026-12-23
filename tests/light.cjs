// The running sky, the land beyond the map and the wide view, for every theme side by side:
//   node tests/light.cjs            all three themes in parallel
//   node tests/light.cjs cave       one of them
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const {spawn}=require('node:child_process')
const themes=['guild','cave','lab','vesper'],theme=process.argv[2]
if(!theme){
  Promise.all(themes.map(name=>new Promise(done=>spawn(process.execPath,[__filename,name],{stdio:'inherit'}).on('exit',done))))
    .then(codes=>{process.exitCode=codes.every(c=>c===0)?0:1})
}else check(theme)

function check(theme){
  const panel=path.join(__dirname,'../plugin/panel')
  // A canvas that keeps its pixels when they are put as a whole and forgets everything else.
  let open=0
  const canvas=()=>{
    const c={width:1,height:1,style:{}},g=new Proxy({canvas:c,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(i){c.pixels=new Uint32Array(i.data.buffer)},
      createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}})
    c.getContext=()=>g;open++;return c
  }
  const env={performance,document:{createElement:canvas}};env.globalThis=env;vm.createContext(env)
  vm.runInContext(['model','world','paths','camera','service','life','grove','weather','creatures','curios','trophies','folk','pixels','motion','boats','art'].map(n=>fs.readFileSync(panel+'/'+n+'.js','utf8')).join('\n')+'\nglobalThis.Atelier=Atelier',env)
  const {HubWorld:world,GuildWeather:weather,HubCamera:camera,GuildLife:life,GuildTrophies:trophies}=env,W=world.width,H=world.height

  // Half an hour has every light, holds each of them and never skips one.
  const seen=new Map();let last=weather.plan(0).mood
  assert.equal(last,'dusk');assert.equal(weather.CYCLE,1800)
  for(let t=0;t<1800*12;t++){
    const p=weather.plan(t);seen.set(p.mood,(seen.get(p.mood)||0)+1);assert.ok(p.left>0&&p.since>=0&&p.span>=60,'Plan at '+t)
    if(p.mood!==last)assert.ok({dusk:['night'],night:['dawn'],dawn:['day'],day:['rain','dusk'],rain:['day']}[last].includes(p.mood),last+' to '+p.mood)
    last=p.mood
  }
  assert.deepEqual([...seen.keys()].sort(),['dawn','day','dusk','night','rain']);for(const [k,n] of seen)assert.ok(n>300,k+' '+n)

  // The strips never touch the map: its pixels and its places are the same before and after.
  const map=canvas();map.width=W;map.height=H
  const sky=new weather.Sky(0),view=new camera.View(1100,820)
  sky.refresh(map,theme,'auto',0,true)
  // Vesper is black and grey: dark at any hour, and hardly a violet pixel in it.
  if(theme==='vesper'){
    let light=0,violet=0;for(const c of map.pixels){const r=c&255,g=c>>8&255,b=c>>16&255;light+=r*.3+g*.59+b*.11;if(b>g+22&&r>g+8&&b>60)violet++}
    light/=map.pixels.length;violet/=map.pixels.length;console.log('vesper: light '+light.toFixed(1)+', violet '+(violet*100).toFixed(2)+'%')
    assert.ok(light<62,'Light '+light);assert.ok(violet<.01,'Violet '+violet)
  }
  const before=map.pixels.slice(),places=JSON.stringify([world.anchors.smoke,world.anchors.sway,world.anchors.lamps,world.anchors.sites])
  view.zoom=0;view.center(768,-5000);sky.advance(map,0,view);sky.finish();sky.paint(canvas().getContext('2d'),map,view,0)
  assert.ok(sky.ready,'A paused scene has the whole land at once');assert.ok(sky.wanted.every(n=>world.layers.includes(n)))
  assert.equal(JSON.stringify([world.anchors.smoke,world.anchors.sway,world.anchors.lamps,world.anchors.sites]),places)
  world.relight(map.getContext('2d'),'dusk');assert.ok(Buffer.from(before.buffer).equals(Buffer.from(map.pixels.buffer)),'The map keeps every pixel')
  const known=new Set(),alpha=(name,x,y)=>{const [,,w]=world.extent(name);return sky.land[name].now.pixels[y*w+x]>>>24}
  const land=()=>{
    for(const name of sky.wanted)if(!known.has(name)){
      known.add(name);const [,,w,h,,step]=world.extent(name),image=sky.land[name].now.pixels;let full=0
      assert.equal(image.length,w*h);for(let i=0;i<image.length;i+=7)if(image[i]>>>24)full+=7
      assert.ok(full>w*h*(name==='sky'||name==='vault'||name==='deep'?.97:name==='brow'?.12:.08),name+' is painted: '+full/w/h)
      // A strip that repeats meets itself: its last column goes over into the first like any two neighbours.
      if(step!==w)continue
      const jump=(a,b)=>{let d=0;for(let y=0;y<h;y++){const p=image[y*w+a],q=image[y*w+b];for(const k of [0,8,16,24])d+=Math.abs((p>>>k&255)-(q>>>k&255))}return d/h}
      let usual=0;for(let x=20;x<w-1;x+=41)usual=Math.max(usual,jump(x,x+1));assert.ok(jump(w-1,0)<=usual*1.15+2,'A seam in '+name+': '+jump(w-1,0)+' of '+usual)
    }
  }
  // While the land is being painted a haze lies there. It goes once the land is there, and at once in a paused scene.
  {
    const young=new weather.Sky(0),v=new camera.View(1100,820);let haze=0,t=10;
    young.refresh(map,theme,'dusk',t,true);v.zoom=0;v.center(768,-5000)
    const fog=young.fog.bind(young);young.fog=(...a)=>{haze++;fog(...a)}
    const frame=()=>{haze=0;young.advance(map,t,v);young.paint(canvas().getContext('2d'),map,v,t);return haze}
    assert.equal(frame(),1,'A haze before the land');
    for(let i=0;!young.whole&&i<900;i++){t+=.04;assert.equal(frame(),1)}
    assert.ok(young.whole);t+=.3;assert.equal(frame(),1,'The land fades in')
    if(theme==='lab'){young.finish();haze=0;young.paint(canvas().getContext('2d'),map,v,t);assert.equal(haze,0,'A pause leaves no haze')}
    for(let i=0;!young.ready&&i<900;i++){t+=.04;frame()}
    assert.ok(young.ready);t+=2.2;assert.equal(frame(),0,'The haze is gone')
  }
  // Nothing is empty in any window: every point of it shows the map or a painted strip, wherever the view is.
  let points=0
  const upper=new Set(['sky','vault','far','near','roof','brow'])
  for(const [w,h] of [[1100,820],[773,1340],[390,1400],[320,2600],[900,900],[1440,960],[2560,1080],[3440,1440],[3840,1080],[3440,700],[5120,900],[1600,300]]){
    const v=new camera.View(w,h)
    for(const zoom of [0,.12,.3,.45,.7,1])for(const y of [-9999,H*.3,H*.7,9999])for(const x of zoom>.5?[-9999,9999]:[768]){
      v.zoom=zoom;v.center(x,y);sky.advance(map,0,v);sky.finish();sky.paint(canvas().getContext('2d'),map,v,0);land()
      const tiles=sky.wanted.map(n=>[n,world.extent(n),sky.tiles(n,v)])
      for(let i=0;i<=24;i++)for(let j=0;j<=24;j++){
        const [a,b]=v.toWorld(Math.min(w-1,i*w/24)+.5,Math.min(h-1,j*h/24)+.5);points++
        if(a>=0&&a<W&&b>=world.dome&&b<H||v.reach===0&&v.w/v.scale<=W+1)continue
        assert.ok(tiles.some(([n,[,,q,r],list])=>(upper.has(n)?b<world.dome+1:n==='aside'||n==='reef'||b>H-73)&&list.some(([X,Y])=>{
          const c=Math.floor(a-X),d=Math.floor(b-Y);return c>=0&&d>=0&&c<q&&d<r&&alpha(n,c,d)>250})),'Empty at '+[a,b].map(Math.round)+' in '+w+'×'+h+', zoom '+zoom+', y '+y)
      }
    }
  }
  assert.equal(known.size,theme==='cave'?10:theme==='guild'?9:8);assert.ok(world.strip('reef').own.sites.beacon?.length&&world.strip('reef').own.sites.isle?.length>5)

  // What hangs in the air round the tower city is whole on its sheet, lit in every hour and moves by whole pixels.
  assert.equal(!!world.strip('aloft'),theme==='guild')
  if(theme==='guild'){
    const {aloft,thread,gap}=world.strip('aloft').own,[,,w,h]=world.extent('aloft');assert.ok(aloft.length>20&&thread[2]>thread[1]&&gap[1]>gap[2])
    for(const mood of world.moods){
      const sheet=new Uint32Array(w*h);for(const _ of world.bake('aloft',mood,sheet));
      aloft.forEach(([u,v,a,b],n)=>{
        let light=0,full=0;assert.ok(u>=0&&v>=0&&u+a<=w&&v+b<=h)
        for(let j=0;j<b;j++)for(let i=0;i<a;i++){const p=sheet[(v+j)*w+u+i];if(!(p>>>24))continue;full++;light+=(p&255)+(p>>8&255)+(p>>16&255);assert.ok(i&&j&&i<a-1&&j<b-1,'Piece '+n+' is cut off')}
        assert.ok(full&&light/full>60,'Piece '+n+' is dark at '+mood+': '+light/full)
      })
    }
    aloft.forEach((q,n)=>{
      const at=[];for(let t=0;t<60;t+=.25)at.push(sky.float(q,t));
      for(const [x,y] of at)assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&Math.abs(x)<=4&&Math.abs(y)<=4)
      at.slice(1).forEach(([x,y],i)=>assert.ok(Math.abs(x-at[i][0])<=1&&Math.abs(y-at[i][1])<=1,'Piece '+n+' jumps'))
      const still=at.every(([x,y])=>!x&&!y);assert.equal(still,n===8,'Only the strands that grow from the tower stay: '+n)
    })
  }

  // People and their tools have as little light as Vesper itself, on the other maps they stay bright.
  if(theme==='vesper'){
    const hall=vm.runInContext('Hall',env),crew=hall.cast(hall.demoRooms()[2],{}),plain=env.document.createElement
    let sum=0,area=0
    const log=c=>{const g=c.getContext('2d');g.fillRect=(x,y,w,h)=>{const c=g.fillStyle;if(!/^#[0-9a-f]{6}$/i.test(c))return;const [r,q,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),n=Math.abs(w*h);sum+=(r*.3+q*.59+b*.11)*n;area+=n};return c}
    env.document.createElement=()=>log(canvas())
    const all=new camera.View(1536,1152);all.zoom=1;all.center(768,576)
    crew.forEach(a=>{a.x=a.y=null;env.Atelier.advance(a,0,0,true,crew)})
    const shine=region=>{sum=area=0;env.Atelier.draw(log(canvas()).getContext('2d'),crew,1,region,all,null,null);assert.ok(area>5000,region+' paints people');return sum/area}
    const warm=shine('guild'),dim=shine('vesper');env.document.createElement=plain
    console.log('people: light '+warm.toFixed(0)+' in the guild, '+dim.toFixed(0)+' in Vesper');assert.ok(dim<warm*.8)
  }

  // The moons of the observatory go round on whole pixels. Behind the planet they are hidden.
  {
    const g=canvas().getContext('2d'),close=new camera.View(500,400),mine={vesper:'#c97b2f',guild:'#c97b2f',cave:'#8a4cc0',lab:'#5f9fb4'}[theme];close.zoom=9;close.center(768,150)
    let left=1e9,right=0,over=0;
    for(let t=0;t<30;t+=.5){
      const dots=[];g.fillRect=(x,y)=>{if(g.fillStyle===mine)dots.push([x,y])};env.Atelier.draw(g,[],t,theme,close,null,null)
      for(const [x,y] of dots){
        assert.ok(Number.isInteger(x)&&Number.isInteger(y));left=Math.min(left,x);right=Math.max(right,x)
        if(Math.hypot(x-768,y-150)<14){over++;assert.ok(Math.sin(t*.33)>0,'A moon shines through the planet at '+t)}
      }
    }
    assert.ok(left<740&&right>796&&over>0,[left,right,over].join())
  }

  // The settlement has room to grow: its places are on the map, apart and not under another thing.
  const plots=world.growth[theme],solid=['tree','tent','greenhouse','statue','well','hay','cart','crystal','skull','pool','fire','tower','bed'].flatMap(k=>world.anchors.sites[k]||[])
  assert.equal(plots.length,10);plots.forEach(([x,y],i)=>{
    assert.ok(['ground'].includes(world.anchors.cover(x,y)),'Plot '+[x,y]);assert.ok(plots.slice(i+1).every(([u,w])=>Math.hypot(u-x,w-y)>30))
    for(const [u,w] of solid)assert.ok(Math.abs(u-x)>16||Math.abs(w-y)>7,'Plot '+[x,y]+' under '+[u,w])
  })
  // Animals and people outside take the light of the hour. Lamps give some of it back.
  const hour=new weather.Sky(0),shine=(mood,x,y)=>{hour.refresh(map,theme,mood,0,true);hour.finish();const c=weather.dye('#ffffff',weather.tint(hour,9,x,y));return [1,3,5].reduce((n,i)=>n+parseInt(c.slice(i,i+2),16),0)/765}
  assert.equal(shine('day',340,200),1);assert.ok(shine('night',340,200)<.75&&shine('rain',340,200)<.9);assert.ok(shine('night',722,926)>=shine('night',340,200))

  // The sky runs for two cycles at two frames a second. Light changes slowly, one at a time.
  view.home();let labels=0,news=0,old=null,longest=0;const run=new weather.Sky(0);run.refresh(map,theme,'auto',0,true)
  const lights=Object.keys(weather.names)
  for(let t=0;t<3600;t+=.5){
    const from=performance.now(),n=run.advance(map,t,view),took=performance.now()-from
    if(n){news++;if(n.label)labels++}
    if(t>60)longest=Math.max(longest,took)
    const now=lights.map(k=>run.weight(k,t)),sum=now.reduce((a,b)=>a+b)
    assert.ok(Math.abs(sum-1)<1e-9,'Weights at '+t)
    if(old)now.forEach((v,i)=>assert.ok(Math.abs(v-old[i])<.02,'A jump of light at '+t+': '+(v-old[i])))
    old=now
  }
  assert.ok(labels>=8&&labels<=12,'Changes '+labels);assert.ok(news<5000,'Repaints only while the light moves: '+news)
  // By hand: two seconds to any light, and the clock leaves it alone.
  for(const mood of ['day','dawn','rain','night','dusk']){
    run.refresh(map,theme,mood,4000,true);for(let t=4000;t<4003;t+=.1)run.advance(map,t,view)
    assert.equal(run.mood,mood);assert.equal(run.weight(mood,4003),1);assert.ok(!run.fading)
  }
  for(let t=4010;t<5000;t+=5)run.advance(map,t,view);assert.equal(run.mood,'dusk');assert.equal(run.look(5000),'dusk')

  // The view opens to mountains and islands only when the whole map is in sight.
  for(const [w,h] of [[1100,820],[796,762],[1500,700],[420,900]]){
    const v=new camera.View(w,h);v.zoom=1.6;v.center(-5000,-5000);
    if(h/v.scale<H*.69){assert.equal(v.reach,0);assert.ok(v.toWorld(0,0)[1]>=-1,'Close up the map ends where it did')}
    v.zoom=Math.min(w/W,h/H)/v.base;v.center(768,-5000);const top=v.toWorld(0,0)[1];
    if(w/h<1.6)assert.equal(v.reach,1);assert.ok(top>=-world.beyond.north-1/v.scale||v.y===H/2,'Not beyond the sky '+top);if(v.y!==H/2)assert.equal(v.side,-1)
    v.center(768,5000);if(v.y!==H/2)assert.equal(v.side,1);v.center(768,H/2);assert.equal(v.side,0)
    v.zoom=0;v.limit();assert.ok(H+world.beyond.north+world.beyond.south<=h/v.scale+1||W<=w/v.scale+1)
  }

  // Real words stay for twelve seconds, whole, and the next speaker follows a second later.
  const scene=new life.Scene(),speaker=id=>({id,state:'working',slot:id==='a'?0:1,x:700,y:600,title:'t'}),crew=[speaker('a'),speaker('b')],text='Длинная реплика. '.repeat(40)
  scene.folk=null;scene.observe(crew,crew,false,0);crew[0].note=text;crew[1].note='Второй';scene.observe(crew,crew,false,1)
  const said=[];for(let t=1;t<40;t+=.25){scene.step(crew,t,.25,{covers:()=>true},true);if(scene.speech&&said.at(-1)?.id!==scene.speech.id)said.push({...scene.speech,start:t});if(!scene.speech&&said.length&&!said.at(-1).end)said.at(-1).end=t}
  assert.deepEqual(said.map(s=>s.id),['a','b']);assert.equal(said[0].text,text)
  assert.ok(Math.abs(said[0].end-said[0].start-12)<.6&&Math.abs(said[1].start-said[0].start-13)<.6,JSON.stringify(said.map(s=>[s.start,s.end])))

  // Eight objects in three metals, all different. A new one flies in once, an old list does not.
  assert.equal(trophies.names.length,8);for(const n of trophies.names)assert.equal(n.length,3)
  const paint=(job,grade)=>{const out=[];trophies.shelf({r:(...a)=>out.push(a),light(){},sparkle(){}},{trophies:[{key:'k',job,grade,at:0,turns:1}]},1,theme,[],1e9);return JSON.stringify(out)}
  assert.equal(new Set([...Array(24)].map((_,i)=>paint(i>>2&7,i%3+(i>23?1:0)))).size>=18,true)
  const kit={r(){},light(){},sparkle(){}},shelf={trophies:[{key:'x',job:1,grade:0,at:1e6,turns:1}]}
  trophies.shelf(kit,shelf,1,theme,[],1e6);assert.equal(shelf.prize,undefined)
  shelf.trophies=[{key:'y',job:2,grade:1,at:1e6+5e3,turns:1,hero:'h'},...shelf.trophies];trophies.shelf(kit,shelf,2,theme,[{key:'h',x:600,y:600}],1e6+6e3)
  assert.equal(shelf.prize.item.key,'y');trophies.prize(kit,shelf,3);trophies.prize(kit,shelf,6);assert.equal(shelf.prize,null)
  trophies.shelf(kit,{},1,theme,[],1)
  console.log(theme+': cycle, strips, every window, wide view, speech and trophies OK · '+points+' points, '+news+' repaints in an hour, longest slice '+longest.toFixed(0)+' ms')
}
