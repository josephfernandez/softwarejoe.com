// Only the next celebration date appears on the card.
export function drawCard(canvas,date){
  const g=canvas.getContext('2d');
  const teal='#103d36',mint='#64dda9',cream='#fff6d9',coral='#fa8a72',honey='#ffce61',ink='#082c29';
  g.save();
  g.scale(2,2);
  g.fillStyle=teal;
  g.fillRect(0,0,600,260);
  function oval(x,y,w,h,color){
    g.fillStyle=color;
    g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fill();
  }
  function rect(x,y,w,h,r,color){
    g.fillStyle=color;
    g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  }
  function path(shape,color){g.fillStyle=color;g.fill(new Path2D(shape))}
  function star(x,y,size,color){
    g.save();g.translate(x,y);g.scale(size,size);
    path('M0 -1 Q.08 -.09 .75 0 Q.08 .09 0 1 Q-.08 .09 -.75 0 Q-.08 -.09 0 -1',color);
    g.restore();
  }
  for(const [x,y,s,c] of [[344,44,12,mint],[530,50,16,honey],[562,117,10,cream],[343,151,9,honey],[566,213,12,mint],[369,200,10,coral],[301,222,7,cream],[282,37,7,coral]])star(x,y,s,c);
  for(let i=0;i<21;i++){
    const a=i*2.4,r=118+i%4*7;
    const x=451+Math.cos(a)*r,y=126+Math.sin(a)*r*.8;
    g.save();g.translate(x,y);g.rotate(a*3);
    rect(-2,-5,4,11,2,[mint,honey,coral][i%3]);g.restore();
  }
  oval(453,217,88,12,ink);
  oval(451,209,94,13,mint);
  oval(451,205,94,13,'#c1f6db');
  rect(379,112,144,93,14,'#da6658');
  rect(379,112,131,93,14,coral);
  rect(379,163,144,11,2,cream);
  oval(451,118,72,16,cream);
  rect(379,118,144,18,3,cream);
  for(let j=0;j<6;j++)rect(379+j*24,120,24,j%2?34:24,12,cream);
  for(let j=0;j<3;j++){
    const x=407+j*44,y=j===1?58:72;
    rect(x-7,y,14,116-y,4,j===1?mint:honey);
    for(let k=y+10;k<115;k+=13){
      g.strokeStyle=cream;g.lineWidth=4;
      g.beginPath();g.moveTo(x-7,k);g.lineTo(x+7,k-7);g.stroke();
    }
    g.save();g.translate(x,y-6);
    path('M0 0 C-18 -2 -7 -17 2 -29 C-1 -17 19 -4 0 0',coral);
    oval(0,-7,5,8,honey);g.restore();
  }
  for(let j=0;j<9;j++)oval(391+j*15,190,3,3,honey);
  function text(line,x,y,size,color,weight=700){
    g.fillStyle=color;
    g.font=weight+' '+size+'px "DM Sans", Arial, sans-serif';
    g.fillText(line,x,y,300);
  }
  text(date?'SAVE THE DATE':'SOFTWARE JOE',33,51,16,mint);
  text(date?'My birthday':'When’s your',31,110,46,cream,800);
  if(date){
    text(date.weekday,33,152,26,honey);
    text(date.full,33,188,29,cream);
    text('SoftwareJoe.com',34,231,16,'#c2e5cf',500);
  }else{
    text('next birthday?',31,161,44,honey,800);
    text('Count down to the day.',33,211,21,cream,500);
  }
  g.restore();
}
