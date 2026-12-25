/* Dishes of D.Burger. Food is rendered in Blender (see DESIGN.md); each picture carries its depth,
   so it is a relief that turns with the pointer. The van is plain geometry. */
'use strict';
function makeFood(T,info,small){
 let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647};
 const C=c=>new T.Color(c),G=()=>new T.Group();
 const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t};
 const mesh=(g,m,par,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);par?.add(o);return o};
 const mat=o=>new T.MeshPhysicalMaterial({roughness:.5,envMapIntensity:.9,...o});
 const M={red:mat({color:'#c9170a',roughness:.4,clearcoat:.35}),yel:mat({color:'#ffb800',roughness:.35,clearcoat:.5}),white:mat({color:'#fff6df',roughness:.32,clearcoat:.4})};
 const label=(w,h,bg,fg,txt,size,rep)=>{const t=canvas(w,h,()=>{});const d=()=>{const x=t.image.getContext('2d');x.clearRect(0,0,w,h);if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}x.fillStyle=fg;x.font=`900 ${size}px Unbounded,"Arial Black",sans-serif`;x.textAlign='center';x.textBaseline='middle';for(let i=0;i<rep;i++)x.fillText(txt,w*(i+.5)/rep,h/2);t.needsUpdate=true};d();document.fonts?.load('900 40px Unbounded').then(d,()=>{});return t};

 /* ---------- relief: a picture bent by its depth ---------- */
 /* phones shrink the pictures while decoding, to spare memory */
 const tex=(file,color,px)=>new Promise((ok,no)=>new T.ImageBitmapLoader().setOptions({imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none',...(color&&small?{resizeWidth:Math.round(px*.62),resizeQuality:'high'}:{})}).load('img/'+file+'.webp',b=>{const t=new T.Texture(b);t.flipY=false;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=color;t.minFilter=color?T.LinearMipmapLinearFilter:T.LinearFilter;t.anisotropy=color?4:1;t.needsUpdate=true;ok(t)},undefined,no));
 const spread={value:0},plane=new T.PlaneGeometry(1,1,small?90:150,small?70:120),DIST=12.4;
 const relief=(key,two)=>{const i=info[key],u={a:{value:null},b:{value:null},z:{value:null},size:{value:new T.Vector4(i.w,i.h,i.x,i.y)},range:{value:new T.Vector2(i.z0,i.z1)},spread:two?spread:{value:0}};
  const m=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,alphaToCoverage:true,transparent:true,
   vertexShader:`uniform sampler2D z;uniform vec4 size;uniform vec2 range;varying vec2 vU;void main(){vU=uv;float h=mix(range.x,range.y,texture2D(z,uv).r);vec2 p=(position.xy*size.xy+size.zw)*(1.-h/${DIST});gl_Position=projectionMatrix*modelViewMatrix*vec4(p,h,1.);}`,
   fragmentShader:`uniform sampler2D a,b;uniform float spread;varying vec2 vU;void main(){vec4 c=mix(texture2D(a,vU),texture2D(b,vU),spread);float e=(c.a-.5)/max(fwidth(c.a),.0001)+.5;if(e<=0.)discard;gl_FragColor=vec4(c.rgb,clamp(e,0.,1.));
#include <colorspace_fragment>
}`});
  const o=new T.Mesh(plane,m);o.frustumCulled=false;o.visible=false;
  /* the second picture (light without neighbours) can come later: until then the first stands in */
  o.load=()=>o.job||=Promise.all([tex(key+(two?'a':''),true,i.px),tex(key+'-z',false)]).then(([a,z])=>{u.a.value=u.b.value=a;u.z.value=z;o.visible=true}).catch(e=>{o.job=null;throw e});
  o.loadSecond=()=>two&&(o.job2||=tex(key+'b',true,i.px).then(t=>{u.b.value=t},()=>{o.job2=null}));
  return o};

 /* burger: layers bottom to top; gap = distance from the layer below in the full stack */
 const burger=G(),GAP=[0,.33,.2,.215,.2,.215,.12,.14,.2],E=Math.cos(15*Math.PI/180),full=GAP.map((_,i)=>GAP.slice(0,i+1).reduce((a,b)=>a+b)),pics=[];
 const layers=GAP.map((gap,i)=>{const g=G(),r=relief('L'+i,true);r.renderOrder=i;g.add(r);pics.push(r);g.userData={gap,k:1,cy:(full[i]-full[8]/2-.23)*E,r};burger.add(g);return g});
 const beef=layers[4].userData.r,chick=relief('L9',true);chick.renderOrder=4;layers[4].add(chick);pics.push(chick);
 const ALL=[0,1,2,3,4,5,6,7,8],BUILD=[[0,1,4,6,7,8],[0,1,4,5,6,7,8],[0,1,2,4,6,7,8],ALL,[0,1,4,5,6,8]];
 /* other dishes: one relief per menu line; the mini versions reuse the big picture */
 const dish=(...lines)=>{const root=G(),by={};const sets=lines.map(([key,s])=>{const g=by[key]||=(()=>{const g=G(),r=relief(key);g.add(r);g.userData={k:0,r};root.add(g);return g})();return{p:[g],s}});return{root,sets,parts:Object.values(by)}};
 const dishes=[null,dish(['hotdog-klassik'],['hotdog-double'],['hotdog-qazili'],['xaggi'],['longer']),dish(['lavash'],['lavash',.8],['lavash-sirli']),dish(['non-kabob'],['donar'],['donar',.82],['club-sandwich']),dish(['fri'],['naggets'],['strips'],['shariki']),dish(['kola-fanta'],['choy'],['limon-choy'],['malina-choy'],['kofe'],['energetik'])];
 const loose=['x-tomato','x-onion','x-leaf'].reduce((o,k)=>(o[k]=()=>{const r=relief(k);pics.push(r);return r},o),{});
 /* order of loading: the opening burger, its second light, then the menu from the first section to the last */
 const first=()=>Promise.all(pics.map(p=>p.load()));
 const rest=async()=>{await Promise.all(pics.map(p=>p.loadSecond()));for(const d of dishes.slice(1))await Promise.allSettled(d.parts.map(p=>p.userData.r.load()))};

 /* delivery van, as drawn on the menu board */
 const van=G(),wheels=[];{
  const V=(pts,d,m,z,b=.1)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();return mesh(new T.ExtrudeGeometry(s,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:6}),m,van,0,0,z)};
  V([[-2.1,0],[-2.1,1.85],[.65,1.85],[1.3,1.02],[2.02,.82],[2.12,.55],[2.12,0]],1.5,M.yel,-.75);
  const gls=mat({color:'#1d1512',roughness:.08,clearcoat:1}),dk=mat({color:'#1b1210',roughness:.7});
  V([[-2.12,-.14],[-2.12,.14],[2.14,.14],[2.14,-.14]],1.56,M.red,-.78,.09);
  for(const z of[-.865,.845])V([[.34,1.08],[.34,1.66],[.62,1.66],[1.08,1.08]],.02,gls,z,.02);
  const ws=mesh(new T.PlaneGeometry(1.0,1.34),gls,van,1.075,1.5,0);ws.rotation.set(0,Math.PI/2,0);ws.rotation.order='ZYX';ws.rotation.z=.665;
  for(const z of[-.58,.58])mesh(new T.SphereGeometry(.16,24,16).scale(.4,1,1),M.white,van,2.2,.5,z);
  for(const s of[1,-1]){const d=mesh(new T.PlaneGeometry(2.1,.53),new T.MeshBasicMaterial({map:label(1024,256,null,'#c0200e','D.BURGER',160,1),transparent:true,toneMapped:false}),van,-.92,1.05,s*.862);d.castShadow=false;if(s<0)d.rotation.y=Math.PI}
  for(const x of[-1.25,1.3])for(const z of[-.74,.74]){const w=G();w.position.set(x,-.14,z);van.add(w);wheels.push(w);
   mesh(new T.CylinderGeometry(.42,.42,.3,40).rotateX(Math.PI/2),dk,w);mesh(new T.CylinderGeometry(.24,.24,.32,30).rotateX(Math.PI/2),M.white,w);for(let i=0;i<5;i++){const a=i*1.257;mesh(new T.CylinderGeometry(.045,.045,.34,10).rotateX(Math.PI/2),dk,w,Math.cos(a)*.14,Math.sin(a)*.14,0)}}
 }
 return{burger,layers,full,E,BUILD,ALL,chicken(on){chick.scale.setScalar(on?1:1e-4);beef.scale.setScalar(on?1e-4:1)},dishes,van,wheels,loose,spread,rnd,first,rest};
}
