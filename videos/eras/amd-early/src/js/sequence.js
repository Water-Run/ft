// 以镜头的首句作为定位，末句的尾音和停顿全部保留。
function setupScene(info,beats){
 const world=Press.timeline(info,beats);
 const cam=makeCamera(world,1920,968);
 cam.track(info.s.start,{x:960,y:484,z:1},[]);
}
scene('open',o=>setupScene(o,[['begin',Akiba.street],['o8',Akiba.counter],['o11',Silicon.mainboard],['ot',Akiba.title]]));
scene('gate',o=>setupScene(o,[['a1',Athlon.sockets],['a5',Athlon.shelves],['a7',Athlon.cartridge],['a11',Athlon.name],['a16',Athlon.clock]]));
scene('numbers',o=>setupScene(o,[['b1',Athlon.xp],['b5',Athlon.barton],['b12',Athlon.receipt],['b20',Athlon.author]]));
scene('amd64',o=>setupScene(o,[['c1',Memory.launch],['c3',Memory.address],['c10',()=>Memory.rack()],['c12',Memory.desktop],['c16',Memory.path],['c22',Memory.flight],['c25',Memory.desktop]]));
scene('peak',o=>setupScene(o,[['d1',Akiba.cafe],['d5',Duel.dual],['d9',Duel.render],['d12',Duel.champ],['d15',Duel.price],['d20',()=>Memory.rack('戴尔',true)]]));
scene('core',o=>setupScene(o,[['e1',Duel.price],['e4',Duel.clock],['e7',Duel.rank],['e10',Duel.july],['e13',Akiba.intel]]));
scene('phenom',o=>setupScene(o,[['f2',Return.names],['f5',Return.packages],['f9',Return.fourth],['f14',Return.test]]));
scene('handoff',o=>setupScene(o,[['begin',Return.money],['z4',Return.fx]]));
scene('credits',o=>setupScene(o,[['begin',Return.credit]]));
ENGINE.after=()=>{
 Press.shutter();
 const accent=(kind,words,g,p=0)=>words.split(' ').forEach(k=>sfx(kind,T(k)+.21,{g,p}));
 for(const sc of L.scenes.filter(s=>s.chap)){
  sfx('whoosh',sc.start-.17,{g:.33,p:-.18});sfx('thud',sc.start+.43,{g:.26,p:.17});
 }
 // 柜台、计时、取数与装机的动作。所有声音均为合成示意。
 accent('thud','o3 o8 o11 ot a2 a4 a7 b1 b7 b12 b16 b22 c2 c6 c10 c16 c19 c25 d1 d8 d12 d15 d20 e1 e10 e14 f5 f10 f17 z4',.24);
 accent('tick','o4 o5 o9 a5 a6 a9 a17 a19 a21 b3 b8 b14 b17 c1 c4 c13 c17 c20 c23 c27 d3 d6 d10 d17 e3 e7 e11 e15 e16 f3 f6 f11 f15 f19 z2 z5',.34,.16);
 accent('pop','o10 o13 a12 a15 b5 b9 b15 b19 c8 c11 c15 c22 c30 d5 d7 d16 e5 e8 e12 e18 f8 f12 f18 z1 z7',.29,-.13);
 accent('blip','a10 a18 b11 c18 c21 c24 c32 d11 d19 e9 f13 z6',.25);
 accent('chime','a13 c9 d14 e17 f20 z8',.21);
 accent('beep','c14 f16',.16);
 for(let j=0;j<5;j++)sfx('tick',T('o7')+j*(T('o8')-T('o7')-.8)/5,{g:.18+j*.035,p:-.12});
 for(let j=0;j<4;j++)sfx('key',T('b13')+.5+j*.17,{g:.26});
 sfx('drive',T('b18')+.33,{g:.12});sfx('thud',T('credits')+.58,{g:.2});
};
