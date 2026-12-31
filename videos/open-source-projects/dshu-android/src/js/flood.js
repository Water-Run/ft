// 墨面：黑墨漫过棚面。取自应用欢迎动画「由白变黑」的那一下，封面和场间转场共用。
// 画面只由传入的参数决定：FLOOD.set({ c: [x, y], a: 朝向角, k: 起伏, sheen: 墨面内部高光, seed, flow: 褶皱沿墨面缓慢流动的相位 })，c 为墨锋经过的一点（舞台像素），a 指向尚未被盖住的一侧（度）；
// pc / pa 给出墨面图案自己的原点和朝向，进场和退场共用一套，墨锋换到另一侧时图案不跳。
(function () {
  const FL = (window.FLOOD = {});
  let M = null, U = null;
  FL.init = function () {
    const THREE = ST.THREE, [W, H] = ST.size;
    U = { res: { value: new THREE.Vector2(W, H) }, c: { value: new THREE.Vector2(0, 0) }, dir: { value: new THREE.Vector2(1, 0) }, k: { value: 1 }, seed: { value: 1 }, sh: { value: 0.34 }, sheen: { value: 1 }, flow: { value: 0 }, po: { value: new THREE.Vector2(0, 0) }, pd: { value: new THREE.Vector2(1, 0) }, lock: { value: 0 } };
    M = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, transparent: false,
      blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
      vertexShader: 'varying vec2 u; void main(){ u = vec2(uv.x, 1.-uv.y); gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: `uniform vec2 res, c, dir, po, pd; uniform float k, seed, sh, sheen, flow, lock; varying vec2 u;
        float h2(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
        // 墨的有向距离（负在墨里），单位为画面高
        float sd(vec2 p){
          vec2 q = p - c/res.y, t = vec2(-dir.y, dir.x); float s = dot(q, t), n = dot(q, dir);
          float w = (vn(vec2(s*1.5 + seed, seed*2.3)) - .5)*.36 + (vn(vec2(s*3.7 + seed*3., 4.2)) - .5)*.13;
          float d = n - w*k;
          return d;
        }
        float hgt(vec2 p){ float d = max(-sd(p),0.), e = 1. - exp(-d*24.); vec2 t = vec2(-pd.y, pd.x), q = p - po/res.y; float s = dot(q,t), n = dot(q,pd) + (vn(vec2(s*1.1+seed, 1.7))-.5)*.5; return e*.030 + (vn(vec2(n*3.1 + seed*5. + flow, s*.35 + 2. + flow*.6))*.062 + vn(vec2(n*6.7 + seed + flow*1.7, s*.5 + 8.))*.012)*smoothstep(0.,.34,d); }
        void main(){
          vec2 p = u*res/res.y; float d = sd(p), px = 1./res.y, a = 1. - smoothstep(-px*.6, px*.6, d);
          // 盖不到的地方：墨在棚面上的接触影
          float s = sh*exp(-max(sd(p - vec2(-.004,.012)),0.)*46.)*(1.-a);
          vec2 e = vec2(px*2.,0.); float hx = hgt(p+e.xy)-hgt(p-e.xy), hy = hgt(p+e.yx)-hgt(p-e.yx); vec3 n = normalize(vec3(-hx, -hy, e.x*2.*.42));
          vec3 r = reflect(vec3(0.,0.,-1.), n);
          vec3 col = mix(vec3(.050,.062,.092), vec3(.016,.020,.031), smoothstep(0.,1.,u.y*.8+u.x*.2));
          // 棚里两条灯：顶上的宽灯、左侧的长条灯，在墨面上拉出高光
          float g = dot(r.xy, pd), ge = dot(r.xy, dir), top = exp(-pow((g+.44)/.13,2.)), side = exp(-pow((g-.30)/.07,2.)), rim = exp(-pow((ge-.74)/.13,2.))*mix(1., 1.-smoothstep(.12,.30,-d), lock);
          float in_ = smoothstep(0.,.12,-d); col += vec3(.52,.62,.88)*top*.13*in_*sheen + vec3(.60,.72,1.)*side*.10*in_*sheen + vec3(.58,.70,1.)*rim*.46;
          col += vec3(.10,.17,.36)*exp(-dot((u-vec2(.30,.42))*vec2(1.3,1.),(u-vec2(.30,.42))*vec2(1.3,1.))*5.)*.55;
          col += (h2(floor(gl_FragCoord.xy/2.))-.5)*2.4/255.;
          float al = a + s; gl_FragColor = vec4(mix(vec3(.10,.14,.24), col, a/max(al,1e-4)), al);
        }` }));
    M.frustumCulled = false; M.renderOrder = -900; M.visible = false; ST.scene.add(M); return FL;
  };
  FL.set = function (o) { if (!M) FL.init(); M.visible = !!o; if (!o) return; U.c.value.set(...o.c); const a = (o.a || 0) * Math.PI / 180; U.dir.value.set(Math.cos(a), Math.sin(a)); { const b = (o.pa ?? o.a ?? 0) * Math.PI / 180; U.pd.value.set(Math.cos(b), Math.sin(b)); U.po.value.set(...(o.pc || o.c)); U.lock.value = o.pc ? 1 : 0; } U.k.value = o.k ?? 1; U.seed.value = o.seed ?? 1; U.sh.value = o.shadow ?? 0.34; U.sheen.value = o.sheen ?? 1; U.flow.value = o.flow || 0; const f = !!o.front; if (M.material.transparent !== f) { M.material.transparent = f; M.material.needsUpdate = true; } M.renderOrder = f ? 5000 : -900; };
})();
