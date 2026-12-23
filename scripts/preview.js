// Headless scene check for Linux with gjs and Cairo. Run from the repository root.
const C=imports.cairo, GLib=imports.gi.GLib;
const source=['model','ledger','journey','trophies','world','weather','paths','service','life','creatures','curios','folk','pixels','motion','boats','art'].map(n=>imports.byteArray.toString(GLib.file_get_contents('plugin/panel/'+n+'.js')[1])).join('\n');
const game=Function(source+'\nreturn {Hall,HubWorld,Atelier,GuildLife,GuildLedger,GuildPixels}')();
// The pixel layer without a browser canvas: every run of equal pixels becomes one box.
{
  const P=game.GuildPixels,{width:W,height:H,buf,begin}=P;let size=1,ox=0,oy=0;
  P.ready=()=>true;
  P.begin=(pixel,x,y,whole)=>{
    size=pixel;const at=v=>(whole?Math.round(v/pixel):v/pixel)*pixel;
    ox=at(x)-W/2*pixel;oy=at(y)-(H-52)*pixel;begin(pixel,x,y,whole);
  };
  P.end=g=>{
    const [l,t,r,b]=P.area();
    for(let y=t;y<b;y++)for(let x=l,e;x<r;x=e){
      const c=buf[y*W+x];for(e=x+1;e<r&&buf[y*W+e]===c;)e++;
      if(c>>>24){g.fillStyle='#'+[c,c>>>8,c>>>16,c>>>24].map(v=>(v&255).toString(16).padStart(2,'0')).join('');g.fillRect(ox+x*size,oy+y*size,(e-x)*size,size)}
      buf.fill(0,y*W+x,y*W+e);
    }
  };
}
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
    // The layer is drawn in the coordinates of the map.
    transform(){ctx.identityMatrix()},
    beginPath(){ctx.newPath()},moveTo(x,y){ctx.moveTo(x,y)},lineTo(x,y){ctx.lineTo(x,y)},closePath(){ctx.closePath()},
    fill(){apply(this.fillStyle);ctx.fillPreserve()},stroke(){apply(this.strokeStyle);ctx.setLineWidth(this.lineWidth);ctx.stroke()},
    fillRect(x,y,w,h){ctx.newPath();ctx.rectangle(x,y,w,h);apply(this.fillStyle);ctx.fill()},
    ellipse(x,y,w,h){ctx.save();ctx.translate(x,y);ctx.scale(w,h);ctx.arc(0,0,1,0,Math.PI*2);ctx.restore()}
  };
  game.HubWorld.create(g,room.region);
  const actors=game.Hall.cast(room,{});
  for(const a of actors)game.Atelier.advance(a,t,0,true);
  const scene=new game.GuildLife.Scene();
  const settings={};game.GuildLedger.observe(settings,actors,true);scene.trophies=settings.ledger.items;scene.growth=settings.ledger.completed;
  scene.observe(actors,actors,true,t);
  scene.step(actors,t,0,view,false);
  game.Atelier.draw(g,actors,t,room.region,view,null,scene);
  surface.writeToPNG(path);
  ctx.$dispose();
}
const rooms=game.Hall.demoRooms();
const room=rooms.find(r=>r.region===ARGV[0])||rooms[0];
if(ARGV[0]==='vesper')room.region='vesper';
render(room,1.46,ARGV[1]||'world.png');
