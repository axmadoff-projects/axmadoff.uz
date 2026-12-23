// The tile wall: Samarkand star-and-cross tiles (WebGL, no libraries) that flip over to show the next picture.
// AxWall(canvas, states) -> { p: progress 0..n-1, draw(), rect(i, box), ... } or null without WebGL.
// state: { src, box: [cx, cy, halfW, halfH] in CSS px or null, calm: [x0, y0, x1, y1] or null, top: 1 = crop from the top }
(function () {
  var S = .35355, A = .1464; // corners of the 8-point star made of two squares, in cells
  function ring(star) { // 16 outline points of a star or of the cross between four stars
    var q = star ? [[.5, 0], [S, A], [S, S], [A, S]] : [[.5, 0], [S, A], [A, A], [A, S]], out = [];
    for (var k = 0; k < 4; k++) { var c = [1, 0, -1, 0][k], s = [0, 1, 0, -1][k]; q.forEach(function (p) { out.push([p[0] * c - p[1] * s, p[0] * s + p[1] * c]); }); }
    return out;
  }
  function norm(a, b, c) { var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; return n.map(function (x) { return x / l; }); }
  function mesh(star) { // per vertex: x, y, z of the cut stone, its normal, edge flag
    var o = ring(star), v = [], top = star ? .3 : .17, k = star ? .87 : .8;
    var O = o.map(function (p) { return [p[0], p[1], 0]; }), I = o.map(function (p) { return [p[0] * k, p[1] * k, .075]; }), C = [0, 0, top];
    function tri(a, b, c, e) { var n = norm(a, b, c); [a, b, c].forEach(function (p) { v.push(p[0], p[1], p[2], n[0], n[1], n[2], e); }); }
    for (var i = 0; i < 16; i++) { var j = (i + 1) % 16; tri(I[i], I[j], C, 0); tri(O[i], O[j], I[j], 1); tri(O[i], I[j], I[i], 1); }
    return new Float32Array(v);
  }
  var VS = '#version 300 es\nprecision highp float;' +
    'layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aE;layout(location=3) in vec4 aI;' + // aI: cell centre px, kind, random
    'uniform vec2 uR;uniform float uC,uT,uIn,uWave,uTime;uniform vec2 uO;uniform vec4 uBA,uBB,uKA,uKB;uniform vec4 uUA,uUB;' +
    'out vec2 vUA,vUB;out vec3 vN;out vec3 vP;flat out vec4 vS;flat out float vKind;flat out float vRnd;out float vFlat;' +
    'float inb(vec4 b,vec2 c){vec2 d=abs(c-b.xy)-b.zw;return step(max(d.x,d.y),1.);}' +
    'float ringd(vec4 b,vec2 c){vec2 d=abs(c-b.xy)-b.zw;return max(d.x,d.y)/uC;}' +
    'float calm(vec4 k,vec2 c){vec2 d=max(k.xy-c,c-k.zw);return 1.-clamp(max(d.x,d.y)/(uC*2.5)+.2,0.,1.);}' + // 1 inside the quiet zone
    'float hump(float t){return sin(3.14159*t);}' +
    'void main(){vec2 c=aI.xy;float rnd=aI.w,k=aI.z;' +
    'vec2 rel=c-uO;float d=length(rel/uR)*.9+rnd*.16;' +
    'float inA=inb(uBA,c),inB=inb(uBB,c),gA=(1.-inA)*step(ringd(uBA,c),1.25),gB=(1.-inB)*step(ringd(uBB,c),1.25);' +
    'float t=clamp((uT*1.9-d)/.75,0.,1.);t=t*t*(3.-2.*t);' +
    'float diff=max(max(inA,inB),max(gA,gB));' +
    'float side=step(.5,t);float in_=mix(inA,inB,side),gz=mix(gA,gB,side);' +
    'float ca=calm(uKA,c),cb=calm(uKB,c),cal=mix(ca,cb,t);' +
    'float th=diff>.5?(t<.5?t:t-1.)*3.14159:hump(t)*.5*(1.-cal);' +
    'float en=clamp((uIn*1.9-length((c-vec2(uR.x*.5,uR.y))/uR)*1.1-rnd*.2)/.6,0.,1.);en=1.-pow(1.-en,3.);' + // first appearance: tiles land on the wall
    'float w=uWave>=0.?exp(-pow((c.x+c.y*.35-uWave)/(uC*1.6),2.)):0.;' +
    'float still=1.-hump(t);float fl=max(in_,max(cal,0.));' +
    'float sc=mix(.972,1.004,max(in_,step(.79,cal))*step(.999,still*en));' +
    'vec3 p=aP;p.xy*=sc;float zf=mix(p.z,0.,fl);p.z=zf*(1.+w*.8);' +
    'vec3 n=normalize(mix(vec3(aN.xy,max(aN.z,.05)),vec3(0.,0.,1.),fl));' +
    'vec2 ax=normalize(vec2(-rel.y,rel.x)+vec2(.001,.002));if(diff>.5)ax=normalize(vec2(.35,1.)*vec2(1.,1.));' +
    'float s=sin(th+(1.-en)*1.9),co=cos(th+(1.-en)*1.9);vec3 a3=vec3(ax,0.);' +
    'vec3 q=p*co+cross(a3,p)*s+a3*dot(a3,p)*(1.-co);vec3 m=n*co+cross(a3,n)*s+a3*dot(a3,n)*(1.-co);' +
    'q.z+=hump(t)*diff*.7+(1.-en)*3.;' +
    'vec2 loc=(c+p.xy*uC*vec2(1.,-1.));vUA=(loc-uUA.xy)/uUA.zw;vUB=(loc-uUB.xy)/uUB.zw;' +
    'vec2 px=c+q.xy*uC*vec2(1.,-1.);float pw=1.-q.z*uC/1100.;vec2 cn=(px/uR*2.-1.)*vec2(1.,-1.);' +
    'gl_Position=vec4(cn,-q.z*.05*pw,pw);vN=m;vP=vec3(px,q.z);vS=vec4(side,in_,gz,en);vKind=k;vRnd=rnd;vFlat=max(cal,0.);}';
  var FS = '#version 300 es\nprecision highp float;' +
    'in vec2 vUA,vUB;in vec3 vN,vP;flat in vec4 vS;flat in float vKind;flat in float vRnd;in float vFlat;' +
    'uniform sampler2D uA,uB;uniform vec3 uL;uniform vec2 uR;uniform vec3 uG1,uG2,uBase,uCl;out vec4 o;' +
    'void main(){vec3 n=normalize(vN);if(n.z<0.)n=-n;vec3 l=normalize(vec3(uL.xy-vP.xy/uR,uL.z)*vec3(1.,-1.,1.));' +
    'float di=max(dot(n,l),0.);vec3 h=normalize(l+vec3(0.,0.,1.));float sp=pow(max(dot(n,h),0.),60.);' +
    'vec3 col=uBase*(.74+.3*di)+(vRnd-.5)*.018;col=mix(col,uCl,smoothstep(.5,.8,vFlat));' +
    'if(vS.z>.5){vec3 g=vKind<.5?uG1:uG2;g*=1.+(vRnd-.5)*.3;col=g*(.45+.75*di)+sp*.55+pow(1.-n.z,2.)*.12;}' +
    'if(vS.y>.5){vec3 im=vS.x<.5?texture(uA,vUA).rgb:texture(uB,vUB).rgb;col=im*mix(.55+.5*n.z,1.,step(.999,n.z));}' +
    'o=vec4(col,1.)*vS.w;}';
  var BS = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(p*4.-1.,.99,1.);}';
  var BF = '#version 300 es\nprecision highp float;uniform vec4 uKA,uKB;uniform vec2 uR;uniform float uT,uC,uIn,uD;uniform vec3 uGr,uCl;out vec4 o;float calm(vec4 k,vec2 c){vec2 d=max(k.xy-c,c-k.zw);return 1.-clamp(max(d.x,d.y)/(uC*2.5)+.2,0.,1.);}' +
    'void main(){vec2 c=vec2(gl_FragCoord.x,uR.y*uD-gl_FragCoord.y)/uD;float k=mix(calm(uKA,c),calm(uKB,c),smoothstep(.2,.8,uT));o=vec4(mix(uGr,uCl,smoothstep(.45,.8,k)),1.)*clamp(uIn*1.6-.5,0.,1.);}';

  window.AxWall = function (cv, states, opt) {
    opt = opt || {};
    var gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) return null;
    function prog(v, f) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.linkProgram(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p: p, u: u };
    }
    var P = prog(VS, FS), B = prog(BS, BF), inst = gl.createBuffer(), kinds = [0, 1].map(function (cross) {
      var d = mesh(!cross), vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 28, a[2]); });
      gl.enableVertexAttribArray(3); gl.vertexAttribDivisor(3, 1);
      return { vao: vao, n: d.length / 7 };
    }), empty = gl.createVertexArray();
    var W = 0, H = 0, dpr = 1, cell = 64, count = 0, tex = {}, me = { p: 0, intro: 1, wave: -1, light: [.35, -.15, .55] };
    function load(src) {
      if (!src || tex[src]) return tex[src];
      var t = tex[src] = { t: gl.createTexture(), w: 1, h: 1, ok: false }, im = new Image();
      gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([232, 236, 238, 255]));
      im.onload = function () {
        gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
        t.w = im.width; t.h = im.height; t.ok = true; if (me.onload) me.onload(src); me.ask();
      };
      im.src = src; return t;
    }
    me.load = load;
    me.size = function (w, h) {
      W = w; H = h; dpr = Math.min(devicePixelRatio || 1, opt.dpr || 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      cell = Math.max(46, Math.min(84, w / (w < 760 ? 8 : 21))); me.cell = cell;
      var nx = Math.ceil(w / cell) + 2, ny = Math.ceil(h / cell) + 2, x0 = w / 2 - Math.floor(nx / 2) * cell, y0 = h / 2 - Math.floor(ny / 2) * cell, a = [[], []];
      for (var j = 0; j <= ny; j++) for (var i = 0; i <= nx; i++) for (var k = 0; k < 2; k++) { var r = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; a[k].push(x0 + (i + k * .5) * cell, y0 + (j + k * .5) * cell, k, r - Math.floor(r)); }
      count = a[0].length / 4; me.x0 = x0; me.y0 = y0;
      gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a[0].concat(a[1])), gl.STATIC_DRAW);
      kinds.forEach(function (m, k) { gl.bindVertexArray(m.vao); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 16, k * count * 16); });
    };
    /** Snap a box so its edges run through crosses: then the frame around it is one row of stars and one of crosses. */
    me.snap = function (cx, cy, hw, hh) { var f = function (v, o) { return o + (Math.round((v - o) / cell - .5) + .5) * cell; }, l = f(cx - hw, me.x0), r = f(cx + hw, me.x0), t = f(cy - hh, me.y0), b = f(cy + hh, me.y0); return [(l + r) / 2, (t + b) / 2, (r - l) / 2, (b - t) / 2]; };
    var FAR = [-9999, -9999, 1, 1];
    function uv(s, t) { // cover crop of the picture over the box
      var b = s && s.box; if (!b) return [0, 0, 1, 1];
      var w = b[2] * 2 + cell * .45, h = b[3] * 2 + cell * .45, k = Math.max(w / t.w, h / t.h), iw = Math.max(w, t.w * k * .94), ih = Math.max(h, t.h * k * .94); // up to 6% squeeze instead of cropping
      return [b[0] - iw / 2, s.top ? b[1] - h / 2 : b[1] - ih / 2, iw, ih];
    }
    me.draw = function () {
      if (!W) return;
      var n = states.length - 1, p = Math.max(0, Math.min(n, me.p)), i = Math.min(n - 1, Math.floor(p)), a = states[Math.max(0, i)], b = states[Math.min(n, i + 1)], hold = opt.hold == null ? .3 : opt.hold, t = n ? Math.max(0, Math.min(1, (p - i - hold) / (1 - 2 * hold))) : 0;
      var ta = load(a.src) || tex[Object.keys(tex)[0]], tb = load(b.src) || ta; if (p - i > .05 && states[i + 2]) load(states[i + 2].src);
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      var ka = a.calm || FAR, kb = b.calm || FAR, u = B.u;
      gl.disable(gl.DEPTH_TEST); gl.useProgram(B.p); gl.uniform4fv(u.uKA, ka); gl.uniform4fv(u.uKB, kb); gl.uniform2f(u.uR, W, H); gl.uniform1f(u.uT, t); gl.uniform1f(u.uC, cell); gl.uniform1f(u.uIn, me.intro); gl.uniform1f(u.uD, dpr); gl.uniform3fv(u.uCl, opt.calm || [1, 1, 1]); gl.uniform3fv(u.uGr, opt.grout || [.74, .775, .795]); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST); gl.useProgram(P.p); u = P.u;
      gl.uniform2f(u.uR, W, H); gl.uniform1f(u.uC, cell); gl.uniform1f(u.uT, t); gl.uniform1f(u.uIn, me.intro); gl.uniform1f(u.uWave, me.wave);
      var ob = b.box || a.box || [W / 2, H / 2]; gl.uniform2f(u.uO, a.box && b.box ? ob[0] - ob[2] : ob[0], ob[1] + (ob[3] || 0) * .3);
      gl.uniform4fv(u.uBA, a.box || FAR); gl.uniform4fv(u.uBB, b.box || FAR); gl.uniform4fv(u.uKA, ka); gl.uniform4fv(u.uKB, kb); gl.uniform4fv(u.uUA, uv(a, ta)); gl.uniform4fv(u.uUB, uv(b, tb));
      gl.uniform3fv(u.uL, me.light); gl.uniform3fv(u.uG1, opt.g1 || [.09, .22, .6]); gl.uniform3fv(u.uG2, opt.g2 || [.07, .58, .57]); gl.uniform3fv(u.uCl, opt.calm || [1, 1, 1]); gl.uniform3fv(u.uBase, opt.base || [.955, .965, .972]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ta.t); gl.uniform1i(u.uA, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tb.t); gl.uniform1i(u.uB, 1); gl.activeTexture(gl.TEXTURE0);
      kinds.forEach(function (m) { gl.bindVertexArray(m.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, count); });
    };
    // Drawn only when something changed: scroll, pointer, a running animation.
    var raf = 0; me.ask = function () { if (!raf) raf = requestAnimationFrame(function (now) { raf = 0; var more = me.tick && me.tick(now); me.draw(); if (more) me.ask(); }); };
    cv.addEventListener('webglcontextlost', function () { if (me.lost) me.lost(); });
    return me;
  };
})();
