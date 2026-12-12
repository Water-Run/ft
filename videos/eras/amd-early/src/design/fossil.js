// 原创恐龙骨架插画，用作片名丝印。非物种复原图。
function skeleton(ink, base) {
  const bone=(x,y,u,v,w)=>{
    const l=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x)*180/Math.PI;
    return `<path transform="translate(${x} ${y}) rotate(${a}) scale(1 ${w})" d="M0 -1 Q${l*.45} -.24 ${l} -1 Q${l+4} 0 ${l} 1 Q${l*.46} .32 0 1 Q-4 0 0 -1"/>`;
  };
  const chain=(rows,w)=>rows.slice(1).map(([x,y],i)=>bone(...rows[i],x,y,w[i]||3)).join('');
  let vertebrae='';
  const paths=[
    [ [4,29],[82,48],[100,82],[232,77],[361,67],[425,58],[487,51],[544,52],[585,58],[626,69],[667,70],[690,60],[707,39],[733,29],[767,31] ]
  ];
  for(const pts of paths){
    for(let j=1;j<pts.length;j++){
      let [x,y]=pts[j-1], [u,v]=pts[j], n=Math.ceil(Math.hypot(u-x,v-y)/16),
          a=Math.atan2(v-y,u-x)*180/Math.PI;
      for(let i=0;i<n;i++){
        const t=i/n,m=x+t*(u-x),r=y+t*(v-y),s=Math.min(.98,.1+m/470,m>590?.64:1);
        vertebrae+=`<g transform="translate(${m} ${r}) rotate(${a})"><path transform="scale(${Math.hypot(u-x,v-y)/n/17} ${s})" d="M0 -6 L4 -5 L1 -17 L8 -20 L10 -8 L16 -6 L15 5 L11 6 L5 17 L2 17 L6 5 L0 6 Z"/></g>`;
      }
    }
  }
  const ribs=Array.from({length:13},(_,j)=>{
    let x=467+j*11,y=59+((x-525)**2)*.002,z=Math.sin((j+2)/17*Math.PI);
    return `<path d="M${x} ${y} q${12+2*j} ${56*z} ${-38+3*j} ${97*z} q${39-2*j} ${-39*z} ${32-3*j} ${-94*z}Z"/>`;
  }).join('');
  let teeth='';
  for(let i=0;i<13;i++){
    const x=801+i*8;
    teeth+=`<path d="M${x} ${59-i*.41} l6 -1 l-5 ${i>9?10:7}Z M${x-5} ${72+i*1.62} l6 1 l-2 -8Z"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 284" width="100%" height="100%" fill="${ink}" stroke-linejoin="round">
  <g opacity=".66">
    ${chain([[424,83],[369,143],[294,138],[242,183],[247,214]],[13,9,6,4])}
    ${chain([[246,182],[246,166],[257,167]],[3,2])}
    ${chain([[246,183],[256,211],[254,219]],[3,2])}
    ${chain([[609,100],[603,155],[652,146],[651,175]],[7,6,3])}
    <path d="M650 173 l-2 22 6 -12 1 -11 M656 147 l13 27 -8 -2 Z"/>
  </g>
  ${vertebrae}${ribs}
  <path d="M338 81 Q374 49 420 58 L469 72 Q451 84 425 85 L384 152 L375 151 L408 82 Q373 78 338 87Z"/>
  <path d="M421 77 L402 155 Q396 170 373 168 L388 160 L408 76Z"/>
  <path d="M419 78 Q418 128 475 140 Q427 116 431 77Z"/>
  <path d="M448 137 Q516 179 581 146 Q528 166 448 137Z"/>
  <path d="M410 92 Q453 104 479 148 L465 157 Q435 123 406 110Z" stroke="${base}" stroke-width="3"/>
  ${bone(475,158,411,218,11)}${bone(466,156,398,208,4)}
  ${bone(411,223,455,263,7)}${bone(406,227,448,263,3)}
  ${chain([[459,264],[486,270],[516,273]],[5,3])}
  ${chain([[454,267],[476,276],[502,278]],[3,2])}
  <path d="M461 260 Q466 227 488 252 Q474 244 469 262Z"/>
  <path d="M558 71 Q612 79 637 120 L621 125 Q588 82 558 85Z"/>
  ${chain([[623,121],[637,171],[689,147],[698,178]],[8,6,3])}
  ${bone(642,173,691,154,2.6)}
  <path d="M695 151 q23 13 17 36 l-4 -12 -17 -17 M697 174 q6 20 -14 27 q13 -10 9 -25M686 157 l-6 36 -4 -11Z"/>
  <path d="M636 119 Q659 70 704 52 L689 71 L653 108Z"/>
  <g transform="translate(0 2)">
  <path d="M735 18 L756 4 L792 5 L822 15 L858 30 L897 36 Q911 39 906 55 L853 55 L797 60 L770 71 L743 59 L750 44Z"/>
  <path fill="${base}" d="M747 24 L762 12 L764 37 L754 43Z M774 15 Q799 9 801 27 Q797 48 777 43 Q767 35 774 15Z M813 23 L855 45 L807 50Z M871 40 Q898 41 897 47 L866 48Z M761 54 L777 48 L768 62Z"/>
  <path d="M750 64 L765 67 L790 70 L903 91 Q901 102 880 100 L802 88 L780 81 L760 86Z"/>
  <path fill="${base}" d="M773 73 L798 77 L785 80Z M827 82 L887 94 L859 91Z"/>${teeth}
  </g></svg>`;
}
