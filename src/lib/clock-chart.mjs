import { formats } from './clock-format.mjs';

export function chartRows(minute) {
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) throw new RangeError('Use a minute from 0 to 59.');
  return Array.from({length:12}, (_,hour) => {
    const time=hour*60+minute;
    return {
      clock:formats(time).regular.slice(0,-3),
      am:formats(time).military,
      pm:formats(time+720).military,
      // Angles clockwise from the top, including the movement between hours.
      short:time/720, long:minute/60
    };
  });
}

// The public hourly PNG and all user-selected minutes use the same drawing.
export function drawChart(canvas,minute) {
  const rows=chartRows(minute);
  canvas.width=1200;
  canvas.height=1920;
  const c=canvas.getContext('2d');
  if(!c)throw new Error('Image tools unavailable');
  const green='#103e35',mint='#d4f3e5',gold='#ffdc80',teal='#066650',cream='#fffaf1';
  const circle=(x,y,r,fill)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  };
  const text=(value,x,y,size,color,weight=700,align='center')=>{
    c.font=weight+' '+size+'px "DM Sans", Arial, sans-serif';
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
    c.fillText(value,x,y);
  };
  const face=(x,y,row)=>{
    circle(x,y,43,green);circle(x,y,38,'white');
    const line=(turn,from,to,width,color)=>{
      const angle=turn*Math.PI*2;
      const dx=Math.sin(angle),dy=-Math.cos(angle);
      c.beginPath();c.moveTo(x+dx*from,y+dy*from);c.lineTo(x+dx*to,y+dy*to);
      c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke();
    };
    for(let i=0;i<4;i++)line(i/4,32,34,4,'#73948b');
    line(row.short,0,20,9,green);line(row.long,0,29,5,'#d64b28');circle(x,y,5,green);
  };
  c.fillStyle=cream;c.fillRect(0,0,1200,1920);
  c.fillStyle=green;c.fillRect(0,0,1200,212);
  text('Military time chart',60,82,83,'white',750,'left');
  text('Same clock face. Two different times.',62,163,42,mint,550,'left');
  circle(1074,90,48,gold);circle(1095,72,41,green);
  for(const [x,y] of [[1041,36],[1140,112],[1121,146]])circle(x,y,5,cream);
  c.fillStyle='#e9e4d5';c.fillRect(0,212,466,98);
  c.fillStyle=mint;c.fillRect(466,212,367,98);
  c.fillStyle=gold;c.fillRect(833,212,367,98);
  text('12-hour clock',233,264,49,green);text('AM',650,264,54,green);
  text('PM',1017,264,54,green);
  rows.forEach((row,i)=>{
    const y=367+114*i;
    if(i%2===0){c.fillStyle='#f0eee3';c.fillRect(0,y-57,1200,114)}
    face(92,y,row);
    text(row.clock,293,y+3,66,green,550);
    text(row.am,650,y+3,72,teal,800);
    text(row.pm,1017,y+3,72,green,800);
  });
  c.fillStyle='#c5d7cf';c.fillRect(464,310,4,1368);c.fillRect(831,310,4,1368);
  c.fillStyle=green;c.fillRect(0,1678,1200,242);
  text('0000 is midnight. 1200 is noon.',600,1740,49,'white',700);
  text('2400 marks midnight at the end of the day.',600,1805,42,mint,500);
  text('SoftwareJoe.com/military-time-converter/',600,1872,42,gold,650);
}
