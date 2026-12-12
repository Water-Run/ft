function sequence(info,beats){
 const world=Press.timeline(info,beats);
 const camera=makeCamera(world,1920,968);
 camera.track(info.s.start,{x:960,y:484,z:1},[]);
}
scene('open',o=>sequence(o,[['begin',Story.opening],['o4',Story.rig],['o7',Story.capture],['o10',Story.packageShot],['ot',Story.cover]]));
scene('box',o=>sequence(o,[['a1',Story.pair],['a4',Story.quote],['a6',Story.vintage],['a9',Story.modules],['a12',Story.detail],['a16',Story.chip],['a18',Story.lanes]]));
scene('render',o=>sequence(o,[['b1',Story.drawBoth],['b3',Story.drawBoth],['b8',Story.pipeline],['b13',Story.ranking],['b19',Story.lanes]]));
scene('clock',o=>sequence(o,[['c1',Story.pile],['c7',Story.box],['c9',Story.hot],['c14',Story.summers]]));
scene('absence',o=>sequence(o,[['d1',Story.years],['d4',Story.cores],['d6',Story.value],['d11',Story.cores]]));
scene('zen',o=>sequence(o,[['e2',Story.drawing],['e6',Story.goal],['e11',Story.detail]]));
scene('evening',o=>sequence(o,[['z1',Story.building],['z3',Story.match],['z7',Story.show],['z11',Story.secs],['z14',Story.building],['z18',Story.ryzen]]));
scene('credits',o=>sequence(o,[['begin',Story.receipt]]));
ENGINE.after=()=>{
 Press.shutter();
 for(const s of L.scenes)if(s.chap){
  sfx('whoosh',s.start-.15,{g:.28,p:-.12});
  sfx('thud',s.start+.4,{g:.22,p:.12});
 }
 const tone=(n,g,words)=>words.split(' ').forEach((k,j)=>sfx(n,T(k)+.17,{g,p:j%2?.14:-.14}));
 tone('thud',0.29,'o1 o4 ot a1 a6 a9 b1 b8 b13 c1 c7 c12 d1 d4 d8 d11 e2 e11 z1 z7 z18 credits');
 tone('tick',0.3,'o3 o5 o7 o8 a2 a4 a7 a10 a12 a15 a17 b3 b5 b9 b11 b14 b16 b20 b22 c3 c5 c9 c11 c14 d3 d6 d9 d12 e4 e7 e9 e12 z3 z5 z8 z11 z13 z15 z17');
 tone('blip',0.24,'o6 o10 a5 a13 a18 b6 b12 b15 b18 c10 d7 e5 e13 z6 z10 z16');
 tone('pop',0.26,'o2 o11 a3 a11 a14 a16 b4 b10 b17 b19 c2 c4 c13 d5 d10 e3 e8 z2 z4 z9 z12 z14');
 tone('chime',0.18,'o12 a19 b7 c15 e10 z19');
 tone('key',0.25,'o9 b21');
};
