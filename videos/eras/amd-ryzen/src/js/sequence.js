function sequence(info,beats){
 const world=Press.timeline(info,beats);
 const camera=makeCamera(world,1920,968);
 camera.track(info.s.start,{x:960,y:484,z:1},[]);
}
scene('open',o=>sequence(o,[['begin',Story.start],['o6',Story.name],['o9',Story.sale],['ot',Story.cover]]));
scene('arrival',o=>sequence(o,[['a1',Story.reporter],['a5',Story.retest],['a8',Story.tag]]));
scene('more',o=>sequence(o,[['b1',Story.first],['b4',Story.six],['b6',Story.plus],['b8',Story.more],['b12',Story.yes]]));
scene('pieces',o=>sequence(o,[['c1',Story.lid],['c3',Story.silicon],['c10',Story.split]]));
scene('play',o=>sequence(o,[['d1',Story.games],['d5',Story.group],['d15',Story.games],['d18',Story.cache]]));
scene('cache',o=>sequence(o,[['e1',Story.x3d],['e8',Story.different],['e12',Story.old],['e16',Story.swap],['e22',Story.sale]]));
scene('am5',o=>sequence(o,[['f1',Story.am5],['f4',Story.previous],['f5',Story.x3d],['f11',Story.games]]));
scene('street',o=>sequence(o,[['begin',Story.flash],['z2',Story.flash],['z5',Story.ticket]]));
scene('credits',o=>sequence(o,[['begin',Story.credits]]));
ENGINE.after=()=>{
 Press.shutter();
 for(const s of L.scenes)if(s.chap){
  sfx('whoosh',s.start-.15,{g:.28,p:-.12});
  sfx('thud',s.start+.4,{g:.22,p:.12});
 }
 const tone=(n,g,words)=>words.split(' ').forEach((k,j)=>sfx(n,T(k)+.17,{g,p:j%2?.14:-.14}));
 tone('thud',0.27,'o1 o6 o9 ot a1 a5 a8 b1 b4 b8 b12 c1 c5 c10 d1 d5 d10 d15 d18 e1 e8 e12 e16 e22 f1 f5 f11 z1 z5 credits');
 tone('tick',0.3,'o3 o4 o7 o10 a2 a6 b2 b5 b6 b9 b11 b14 c2 c4 c7 c8 d3 d6 d8 d11 d13 d16 e2 e3 e6 e9 e13 e15 e17 e20 e24 f2 f4 f7 f9 f12 z2 z3 z6');
 tone('pop',0.27,'o2 o8 a4 b3 b7 b10 c3 c6 c9 d2 d7 d9 d12 d19 e4 e10 e14 e18 e23 f3 f6 f10 z4');
 tone('blip',0.26,'o5 o11 a7 b13 c11 d4 d14 e5 e11 e19 f13');
 tone('chime',0.17,'a9 b15 d17 e25 z7');
 tone('beep',0.13,'e21');
};
