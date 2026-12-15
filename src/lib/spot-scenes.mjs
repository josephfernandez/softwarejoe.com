// World coordinates stay fixed as the two pictures resize. Each change is drawn
// inside its own hit circle. The same painting code produces the static puzzle.
export const scenes=[
 {name:'At the harbor', spots:[
  [86,77,54,'Sun','The sun loses its rays.'],
  [289,83,46,'Cloud','The little cloud disappears.'],
  [580,77,43,'Lighthouse roof','The roof changes from red to striped yellow.'],
  [393,181,45,'Sailboat flag','The flag points the other way.'],
  [593,214,46,'Lighthouse door','A round window appears in the door.'],
  [162,251,46,'Bill’s face','Bill winks.'],
  [425,310,47,'Sailboat hull','One porthole disappears.'],
  [95,403,48,'Bucket','A shovel appears in the bucket.'],
  [580,401,55,'Crab','The crab gets a mustache.']
 ]},
 {name:'Midnight delivery',spots:[
  [99,81,57,'Planet','The planet loses its ring.'],
  [287,79,48,'Shooting star','The shooting star loses its tail.'],
  [485,72,47,'Moon','The moon goes from full to crescent.'],
  [635,182,46,'Rocket window','A passenger appears in the window.'],
  [163,225,46,'Saucer','The saucer’s center light disappears.'],
  [365,206,52,'Bill’s face','Bill’s smile turns into a surprised O.'],
  [111,382,52,'Moon rock','The rock sprouts a flower.'],
  [341,391,53,'Parcel','The parcel loses its red ribbon.'],
  [581,380,49,'Flag','The star on the flag becomes a heart.']
 ]},
 {name:'The donut shop',spots:[
  [95,84,46,'Clock','The minute hand points to three instead of twelve.'],
  [302,66,55,'Awning','One stripe changes color.'],
  [570,89,50,'Hanging lamp','The lamp switches off.'],
  [106,221,45,'Cup','The cup loses its heart.'],
  [305,216,47,'Bill’s eyes','Bill puts on sunglasses.'],
  [527,227,45,'Register','The register shows two dots instead of three.'],
  [133,373,55,'Pink donut','The sprinkles disappear.'],
  [376,357,48,'Cake','A cherry appears on the cake.'],
  [616,384,51,'Tip jar','A coin appears in the jar.']
 ]}
];
export const combinations=[];
for(let m=0;m<512;m++)if(m.toString(2).split('1').length===6)combinations.push(m);
export const count=combinations.length*scenes.length;
export function puzzle(id){
 const n=Number.isInteger(id)&&id>=1&&id<=count?id-1:0;
 const index=n%scenes.length;
 const mask=combinations[(Math.floor(n/scenes.length)*53+74+17*index)%combinations.length];
 return {id:n+1,index,mask,...scenes[index]};
}
// The harbor Short uses two changes from the original art. Keep its share
// link separate from the numbered five-change puzzles and daily rotation.
export function harborShort(){
 return {...puzzle(1),short:true,mask:(1<<3)|(1<<8)};
}
export function draw(c,index,mask=0){
 const ink='#122b3c',milk='#fff6d7',gold='#ffc543',tomato='#fa6345',mint='#59dfbd',sea='#0c938e',blue='#286491',pink='#ff7791';
 const changed=i=>!!(mask&(1<<i));
 c.save();
 c.scale(c.canvas.width/720,c.canvas.height/480);
 c.lineJoin=c.lineCap='round';
 function paint(fill,w=4,border=ink){
  if(fill){c.fillStyle=fill;c.fill()}
  if(w){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
 }
 function box(x,y,w,h,r,color,b=4,line){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(color,b,line)
 }
 function oval(x,y,w,h,color,b=4,line){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);paint(color,b,line)
 }
 function dot(x,y,r,col,w=0,line){oval(x,y,r,r,col,w,line)}
 function line(x,y,a,b,color=ink,width=4){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);paint(null,width,color)
 }
 function path(pt,color,w=4,stroke=ink){
  c.beginPath();c.moveTo(pt[0],pt[1]);
  for(let i=2;i<pt.length;i+=2)c.lineTo(pt[i],pt[i+1]);
  if(color)c.closePath();paint(color,w,stroke);
 }
 function arc(x,y,r,a,b,color=ink,w=4){
  c.beginPath();c.arc(x,y,r,a*Math.PI,b*Math.PI);paint(null,w,color)
 }
 function sky(top,bottom,h=480){
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,top);g.addColorStop(1,bottom);
  box(0,0,720,480,0,g,0)
 }
 function at(x,y,rot,size,fn){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(size,size);fn();c.restore()
 }
 function star(x,y,r,color=milk){
  const pts=[];
  for(let i=0;i<10;i++){
   const a=Math.PI*(i/5-.5),s=i%2?r*.46:r;
   pts.push(x+s*Math.cos(a),y+s*Math.sin(a))
  }
  path(pts,color,0)
 }
 function heart(x,y,r,color){
  at(x,y,0,r,()=>{
   dot(-.41,-.2,.53,color);dot(.41,-.2,.53,color);
   path([-.88,.05,0,.93,.88,.05,0,-.13],color,0)
  })
 }
 function cloud(x,y,size){
  at(x,y,0,size,()=>{
   box(-40,0,80,15,8,milk,0);dot(0,-3,18,milk);
   dot(19,2,12,milk);dot(-22,5,10,milk);
  })
 }
 function bill(x,y,s,mood){
  at(x,y,-.055,s,()=>{
   for(const sign of [-1,1]){
    line(sign*32,92,sign*37,127,ink,20);
    box(sign*41-24,119,48,19,9,'#446176');
    line(sign*39,64,sign*84,89,ink,18);
    dot(sign*83,90,17,milk,4);
    line(sign*86,85,sign*91,89,ink,2)
   }
   box(-58,34,116,74,25,'#315369',6);
   box(-35,70,70,21,8,ink);dot(21,80,5,mint);line(-21,80,-12,80,milk,3);
   path([-29,-46,-29,-94,-14,-86,0,-96,14,-86,29,-94,29,-46],milk,5);
   line(0,-83,0,-58,sea,3);
   path([7,-79,-7,-79,-7,-72,7,-68,7,-62,-7,-62],null,4,sea);
   box(-96,-59,192,120,38,'#ee8e28',6);
   box(-92,-55,184,108,35,gold,0);
   line(-55,-49,44,-49,'#ffe89b',4);
   box(-79,-42,158,85,27,'#265265',5);
   box(-72,-35,144,73,22,'#102c3f',0);
   for(const j of [-1,1]){
    if(mood==='wink'&&j===1)arc(29,-4,10,1.12,1.88,mint,6);
    else {oval(j*29,-7,8,13,mint,0);dot(j*29+2,-13,3,milk)}
   }
   if(mood==='shades'){
    line(-43,-17,43,-17,milk,4);
    for(const j of [-1,1]){
     box(j*23-19,-16,37,27,9,'#315e7b',3,milk);
     line(j*23-12,4,j*23+1,-10,'#81cbd8',4)
    }
   }
   if(mood==='o')oval(0,17,8,10,null,5,mint);
   else arc(0,4,18,.2,.8,mint,5);
   box(-28,43,56,19,5,milk,3);
   c.font='bold 14px sans-serif';c.textAlign='center';c.fillStyle=ink;c.fillText('BILL',0,58);
  })
 }
 function plank(y,h){
  box(-8,y,736,h,0,'#d68a51',5);
  for(let i=0;i<4;i++){
   const yy=y+i*h/4;
   line(0,yy+5,720,yy+5,'#ffc17d',5);
   line(0,yy,720,yy,ink,3);
   for(let x=36+73*(i%3);x<710;x+=206){
    line(x,yy,x-10,yy+h/4,ink,3);
    dot(x+10,yy+12,3,ink);
    line(x+29,yy+14,x+76,yy+14,'#a95b38',3)
   }
  }
 }
 if(index===0){
  sky('#6ed3de','#ffe7ac',274);
  dot(86,77,31,gold,4);
  if(!changed(0))for(let i=0;i<12;i++)at(86,77,i*Math.PI/6,1,()=>line(40,0,47,0,ink,4));
  if(!changed(1))cloud(289,83,1);
  cloud(690,113,1.45);cloud(194,42,.68);cloud(440,112,.73);
  for(const [x,y] of [[222,122],[249,138],[470,49],[503,37]]){
   path([x-10,y-4,x,y+3,x+10,y-4],null,3)
  }
  path([-5,215,64,166,104,189,213,158,289,220,365,196,491,238,680,161,730,192,735,300,-5,300],'#5a9c95',0);
  box(-3,253,729,197,0,'#1aa5a2',0);
  for(let i=0;i<32;i++){
   const x=(i*89)%715,y=262+(i*43)%88;
   line(x,y,x+18+(i%4)*6,y,i%3?mint:milk,3)
  }
  path([475,249,511,214,563,209,662,221,725,185,725,271,615,260,491,271],'#66827e');
  path([549,122,616,122,637,238,527,238],milk);
  path([544,148,622,148,626,175,539,175],tomato,0);
  box(545,84,72,40,4,gold);line(581,87,581,119);
  box(530,117,102,13,5,'#256379');
  line(581,35,581,52);dot(581,35,6,tomato,3);
  path([536,85,581,51,626,85],changed(2)?gold:tomato);
  if(changed(2)){line(559,81,582,58);line(580,81,593,67)}
  box(576,191,34,46,[15,15,1,1],blue);
  if(changed(4))dot(593,207,8,milk,3);
  dot(602,225,3,gold);
  for(const x of [662,692]){line(x,238,x,190,ink,6);dot(x,188,13,sea,3)}
  oval(390,334,107,7,'#107e81',0);
  line(393,167,393,304,ink,6);
  path([393,210,393,288,289,288],milk);
  path([401,226,401,288,465,288],gold);
  path([393,169,changed(3)?428:358,180,393,193],tomato,3);
  path([274,297,495,297,462,328,305,328],tomato);
  for(const x of [341,383,425])if(x!==425||!changed(6))dot(x,311,8,milk,3);
  plank(353,130);
  oval(162,368,96,10,'#925132',0);
  bill(162,251,.84,changed(5)?'wink':'');
  for(const x of [17,699]){
   box(x-21,299,42,127,9,'#a55a36');
   oval(x,300,21,7,'#e8a76b');
   for(let i=0;i<3;i++)box(x-26,320+i*10,52,10,5,milk,2)
  }
  if(changed(7)){
   line(108,377,87,417,ink,7);oval(111,372,9,8,gold,4)
  }
  path([59,397,129,397,119,450,69,450],tomato);
  box(54,391,80,12,5,gold);arc(94,401,29,.03,.97,milk,4);
  dot(358,413,37,milk,4);dot(358,413,17,'#ad653e',3);
  for(let i=0;i<4;i++)arc(358,413,27,i*.5-.075,i*.5+.075,tomato,17);
  for(const sign of [-1,1]){
   for(let i=0;i<3;i++)path([580+sign*31,408+i*7,580+sign*(62-i*4),410+i*9,580+sign*(73-i*3),398+i*19],null,5);
   line(580+sign*32,414,580+sign*80,382,ink,9);
   dot(580+sign*78,374,21,tomato,4);
   path([580+sign*71,353,580+sign*78,374,580+sign*90,355],null,4)
  }
  oval(580,410,53,33,tomato);
  for(const x of [561,599]){dot(x,386,12,milk,3);dot(x,385,5,ink)}
  arc(580,411,15,.2,.8,ink,4);
  if(changed(8)){
   oval(568,409,15,7,ink,0);oval(592,409,15,7,ink,0)
  }
 }
 if(index===1){
  sky('#101c45','#70488f',390);
  for(let i=1;i<=77;i++){
   const x=(i*157)%720,y=(i*61)%348;
   if(i%6===0)star(x,y,6,gold);else dot(x,y,1+i%2,milk)
  }
  at(99,81,-.32,1,()=>{
   dot(0,0,34,pink,4);arc(-8,-13,31,.03,.68,'#c35071',7);
   if(!changed(0))oval(0,0,51,10,null,6,gold)
  });
  if(!changed(1))for(let j=0;j<3;j++)line(256,102-9*j,294,83-9*j,mint,4);
  star(304,70,20,gold);
  dot(485,72,36,milk,4);
  if(changed(2))dot(499,65,29,'#272657');
  for(const [x,y] of [[462,66],[478,92],[471,78]])dot(x,y,5,'#ecbd76');
  path([0,331,132,293,277,338,453,267,617,337,720,282,720,480,0,480],'#8569a7',0);
  path([-4,330,200,353,434,300,727,349,729,484,-5,485],'#bd9bcb');
  for(let i=1;i<=24;i++){
   const x=i*263%720,y=356+i*39%127;
   oval(x,y,8+i%7,4,'#876398',0)
  }
  at(635,182,.32,1,()=>{
   path([-17,84,0,147,17,84],tomato);path([-9,84,0,126,9,84],gold,0);
   path([-36,20,-68,88,-24,71,26,71,68,88,36,20],tomato);
   box(-24,62,48,28,5,blue);
   oval(0,-8,41,80,milk);
   path([-34,-53,0,-104,34,-53],tomato);
   dot(0,0,28,blue,5);dot(0,0,19,'#57bdd5');
   if(changed(3)){dot(0,2,18,mint,3);dot(-6,1,4,ink);dot(6,1,4,ink);arc(0,4,7,.25,.75,ink,3)}
  });
  path([126,241,208,241,265,346,64,346],'#aee9db55',0);
  oval(163,206,54,56,'#6dcbd5');
  dot(162,187,26,mint,4);
  for(const x of [152,172])oval(x,184,5,9,ink,0);
  arc(162,190,9,.15,.85);
  oval(163,222,99,26,blue);
  oval(163,211,98,17,'#85d4df');
  for(let j=-2;j<3;j++)if(j||!changed(4))dot(163+j*35,223-Math.abs(j)*3,8,gold,3);
  oval(363,339,105,14,'#745589',0);
  dot(365,201,116,'#68cbd333',7,milk);arc(365,201,105,1.17,1.36,milk,6);
  bill(365,206,.96,changed(5)?'o':'');
  if(changed(6)){
   line(111,390,111,351,sea,5);
   for(let j=0;j<6;j++)at(111,352,j*Math.PI/3,1,()=>dot(12,0,7,pink,2));
   dot(111,352,7,gold)
  }
  path([57,422,73,390,108,377,140,387,169,422],'#615786');
  path([73,390,108,377,139,387,104,397],'#9789bc',2);
  box(265,351,152,89,6,'#db8c57',5);
  box(265,350,152,21,4,'#ffcd86',4);
  for(const j of [280,386])line(j,422,j+13,422,ink,3);
  if(!changed(7))box(328,349,25,89,2,tomato,3);
  line(539,328,539,449,ink,7);dot(539,327,7,gold,3);
  path([540,347,630,347,619,381,630,410,540,410],tomato);
  if(changed(8))heart(581,378,21,milk);else star(581,379,24)
 }
 if(index===2){
  sky('#f4bf86','#fbe0a7');
  for(let y=0;y<315;y+=40){
   line(0,y,720,y,'#d79267',2);
   for(let x=(y%80?55:0);x<720;x+=110)line(x,y,x,y+40,'#d79267',2)
  }
  box(177,14,292,208,12,sea,6);
  box(188,32,270,173,9,'#14404a',3);
  for(let x=197;x<464;x+=43)star(x,126,5,gold);
  for(let i=0;i<7;i++){
   const x=169+i*44;
   box(x,0,44,97,[0,0,21,21],i%2?milk:tomato,3);
   if(i===3&&changed(1))box(x+2,25,40,70,[0,0,20,20],sea,0)
  }
  box(164,11,317,19,7,'#743934',4);
  dot(95,84,49,sea,5);dot(95,84,40,milk,3);
  for(let j=0;j<12;j++)at(95,84,j*Math.PI/6,1,()=>dot(33,0,2,ink));
  line(95,84,changed(0)?121:95,changed(0)?84:58,ink,5);
  line(95,84,78,95,ink,5);dot(95,84,5,tomato);
  line(570,0,570,61,ink,6);
  if(!changed(2))for(let j=-1;j<=1;j++)line(570+j*24,114,570+j*28,125,milk,5);
  dot(570,91,17,changed(2)?'#917271':gold,4);
  path([525,90,554,50,586,50,615,90],sea);
  box(517,86,106,10,5,mint);
  box(25,253,157,14,6,'#90533b');
  oval(103,250,57,6,milk,3);
  dot(146,217,19,null,9,milk);dot(146,217,25,null,3,ink);
  box(70,194,69,51,[3,3,19,19],milk,4);
  oval(104,194,35,5,'#84472f',3);
  if(!changed(3))heart(105,220,15,tomato);
  for(const x of [86,109])path([x,181,x-4,171,x+4,160],null,5,milk);
  bill(305,222,.94,changed(4)?'shades':'');
  box(466,198,124,87,13,sea,5);box(476,208,102,35,8,ink);
  for(const x of [498,527,556])if(x!==527||!changed(5))dot(x,226,8,mint);
  box(449,260,156,35,6,mint);line(499,277,555,277,ink,6);
  for(let j=0;j<4;j++)box(465+34*j,250,21,14,4,milk,3);
  box(641,222,47,69,12,'#97573d');
  for(let j=0;j<3;j++)at(664,229,(j-1)*.26,1,()=>{
   box(-9,-79,18,91,9,gold,3);for(const y of [-66,-51,-36])line(-7,y,6,y-4,tomato,3)
  });
  plank(290,200);
  box(0,416,720,64,0,'#168a86',3);
  for(let i=0;i<24;i++)path([i*33,444,i*33+16,429,i*33+33,444,i*33+16,459],mint,0);
  for(const x of [133,377])oval(x,407,103,18,milk,4);
  for(const x of [89,178]){dot(x,343,42,'#cf703e',4);dot(x,342,15,'#823a2d',4)}
  dot(133,373,50,'#b96231',5);dot(133,369,44,pink,2);dot(133,369,16,'#813e29',4);
  if(!changed(6))for(let j=0;j<13;j++)at(133,369,j*.48,1,()=>line(26,-3,31,5,[gold,mint,milk][j%3],5));
  box(304,352,145,56,6,'#6f3c35');box(304,377,145,12,1,pink,2);
  box(302,347,149,19,9,milk,3);
  for(let j=0;j<7;j++)dot(316+j*20,350,11,milk);
  if(changed(7)){line(376,332,387,318,sea,4);dot(376,334,13,tomato,3)}
  box(561,330,110,102,25,'#9cdac8',5);box(573,310,86,27,6,'#d6f4d4',4);
  line(598,323,636,323,ink,4);
  if(changed(8)){dot(616,390,25,gold,4);star(616,390,15,tomato)}
  line(573,365,573,390,milk,5);
 }
 c.restore();
}
