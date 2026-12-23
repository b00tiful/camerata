// Headless scene check for Linux with gjs and Cairo. Run from the repository root.
const C=imports.cairo, GLib=imports.gi.GLib;
const source=['model','ledger','journey','trophies','world','weather','paths','life','creatures','curios','folk','art'].map(n=>imports.byteArray.toString(GLib.file_get_contents('plugin/panel/'+n+'.js')[1])).join('\n');
const game=Function(source+'\nreturn {Hall,HubWorld,Atelier,GuildLife,HearthLedger}')();
function color(c){
  return [c.slice(1,3),c.slice(3,5),c.slice(5,7),c.slice(7,9)||'ff'].map(n=>parseInt(n,16)/255);
}
function render(room,t,path){
  const {width:w,height:h}=game.HubWorld;
  const view={w,h,x:w/2,y:h/2,tx:0,ty:0,scale:1,covers:()=>true};
  const surface=new C.ImageSurface(C.Format.ARGB32,w,h), ctx=new C.Context(surface);
  function apply(c){
    if(typeof c==='string')ctx.setSourceRGBA(...color(c));else ctx.setSource(c.val);
  }
  const g={
    clip(rule){ctx.setFillRule(rule==='evenodd'?C.FillRule.EVEN_ODD:C.FillRule.WINDING);ctx.clip();ctx.setFillRule(C.FillRule.WINDING)},rect(x,y,w,h){ctx.rectangle(x,y,w,h)},clearRect(){},save(){ctx.save()},restore(){ctx.restore()},translate(x,y){ctx.translate(x,y)},rotate(a){ctx.rotate(a)},scale(x,y){ctx.scale(x,y)},
    createRadialGradient(...args){const val=new C.RadialGradient(...args);return {val,addColorStop(s,c){val.addColorStopRGBA(s,...color(c))}}},
    beginPath(){ctx.newPath()},moveTo(x,y){ctx.moveTo(x,y)},lineTo(x,y){ctx.lineTo(x,y)},closePath(){ctx.closePath()},
    fill(){apply(this.fillStyle);ctx.fillPreserve()},stroke(){apply(this.strokeStyle);ctx.setLineWidth(this.lineWidth);ctx.stroke()},
    fillRect(x,y,w,h){ctx.newPath();ctx.rectangle(x,y,w,h);apply(this.fillStyle);ctx.fill()},
    ellipse(x,y,w,h){ctx.save();ctx.translate(x,y);ctx.scale(w,h);ctx.arc(0,0,1,0,Math.PI*2);ctx.restore()}
  };
  game.HubWorld.create(g,room.region);
  const actors=game.Hall.cast(room,{});
  for(const a of actors)game.Atelier.advance(a,t,0,true);
  const scene=new game.GuildLife.Scene();
  const settings={};game.HearthLedger.observe(settings,actors,true);scene.trophies=settings.ledger.items;scene.growth=settings.ledger.completed;
  scene.observe(actors,actors,true,t);
  scene.step(actors,t,0,view,false);
  game.Atelier.draw(g,actors,t,room.region,view,null,scene);
  surface.writeToPNG(path);
  ctx.$dispose();
}
const rooms=game.Hall.demoRooms();
const room=rooms.find(r=>r.region===ARGV[0])||rooms[0];
render(room,1.46,ARGV[1]||'world.png');
