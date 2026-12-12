// 以板上的插槽、内存、时钟、核心为叙事对象。其余实物以原图中的型号为准。
const Silicon=(()=>{
 const P=Press;
 const {rect,circ,poly,line,route,draw,at,within,mark,text,rise,prog,since,got,photo,stamp,edge,outline,via,pulse,db,spin,rail,chipBoard,bus,flare,headline}=P;
 const {black,pine,bg,cream,acid,brass,mint,paper,circuit,blue,olive,red}=P.C;
 function board(x,y,z=1){
  at(x,y,z,()=>{
   rect(0,9,836,591,black);rect(0,0,836,591,'#397c59');outline(7,7,822,577,mint,3);
   for(let j=0;j<8;j++){
    route([313+13*j,260,313+13*j,352,409+13*j,448,806,448+j*12],mint,3);
    route([450+21*j,53,450+21*j,209,530+21*j,289,530+21*j,410],circuit,5);
    rect(65,53+j*66,42,45,paper);rect(30,59+j*66,51,33,olive);
   }
   for(let i=0;i<4;i++){via(i%2?804:32,i>1?558:32,13)}
   for(let j=0;j<3;j++){rect(137,294+j*93,324,37,paper);rect(145,304+j*93,297,12,black);rect(306,298+j*93,10,24,brass)}
   for(let j=0;j<3;j++){rect(628+j*58,71,31,323,black);rect(639+j*58,78,6,309,brass);rect(622+j*58,67,40,12,paper);rect(622+j*58,385,40,12,paper)}
   for(let j=0;j<12;j++){const a=164+j*33;circ(a,76,15,black);circ(a,71,13,paper);line(a-7,71,a+7,71,olive,2)}
   rect(133,135,380,55,black);rect(146,152,352,18,brass);
   for(let j=0;j<40;j++)rect(149+8.6*j,155,4,12,black);
   rect(133,105,21,111,black);rect(505,105,21,111,black);
   rect(519,309,83,82,black);outline(496,430,96,88,paper,3);circ(543,473,39,olive);circ(543,468,34,paper);
   for(let j=0;j<7;j++)rect(142+j*45,229,33,24,black);
   flare(311,269,497,436,pulse(.46),acid,9);
   flare(496,439,807,439,pulse(.46,.5),brass,9);
  },-.07)
 }
 function mainboard(){
  edge();rect(0,0,719,272,bg);board(930,228+51*(1-P.q),1.04);
  text('1999.08　/　秋叶原',88,180,48,acid,796,610,'left','Mono');
  headline('一款主板',83,313,795,136);
  text('微星　'+db.akiba.board,94,535,61,cream,744,610,'left','Mono');
  text('主板结构示意',99,774,34,cream,603,500);
  const v=prog('o13',1.45);rect(92,680,Math.max(5,v*683),9,brass);
  P.via(92+v*683,684,15)
 }
 return {mainboard,board};
})();
