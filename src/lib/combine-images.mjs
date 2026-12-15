export const maxPixels=8_000_000;
const edge=4096;

// Match the shorter common edge so neither original needs enlargement.
// Optional caption bands and gutters are outside the source rectangles.
export function layout(a,b,stacked=false,labels=false,gap=false){
  for(const {width,height} of [a,b]){
    if(![width,height].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=65535))
      throw RangeError('Check image dimensions.');
  }
  const common=stacked?'width':'height';
  const length=Math.min(a[common],b[common]);
  const scaled=[a,b].map(img=>({w:img.width*length/img[common],h:img.height*length/img[common]}));
  const width=stacked?length:scaled[0].w+scaled[1].w;
  const height=stacked?scaled[0].h+scaled[1].h:length;
  const gutter=gap?Math.max(1,Math.round(Math.min(width,height)*.018)):0;
  const band=labels?Math.max(1,Math.round(Math.min(scaled[0].w,scaled[1].w,scaled[0].h,scaled[1].h)*.105)):0;
  const w=width+(stacked?0:gutter);
  const h=height+(stacked?gutter+band*2:band);
  const factor=Math.min(1,(edge-3)/w,(edge-3)/h,Math.sqrt((maxPixels-30000)/(w*h)));
  const size=x=>x?Math.max(1,Math.round(x*factor)):0;
  const space=size(gutter),strip=size(band);
  if(labels&&strip<10)throw RangeError('These pictures are too small or too narrow for labels. Turn labels off.');
  const boxes=scaled.map(({w,h})=>({x:0,y:strip,w:size(w),h:size(h)}));
  if(stacked)boxes[1].y+=boxes[0].h+space+strip;
  else boxes[1].x=boxes[0].w+space;
  return {width:boxes[1].x+boxes[1].w,height:boxes[1].y+boxes[1].h,boxes,strip};
}

// Mutate the first decoded RGBA buffer to avoid another full-size allocation.
export function differences(first,second,threshold=0){
  if(first.length!==second.length||first.length%4!==0||!Number.isInteger(threshold)||threshold<0||threshold>255)
    throw RangeError('Use matching pixels and an integer threshold between 0 and 255.');
  let changed=0;
  for(let i=0;i<first.length;i+=4){
    const hit=Math.max(Math.abs(first[i]-second[i]),Math.abs(first[i+1]-second[i+1]),
      Math.abs(first[i+2]-second[i+2]),Math.abs(first[i+3]-second[i+3]))>threshold;
    if(hit)changed++;
    first[i]=hit?255:20;
    first[i+1]=hit?197:47;
    first[i+2]=hit?57:43;
    first[i+3]=255;
  }
  return changed;
}

export function validFormat(header){
  const prefix=(bytes,offset=0)=>bytes.every((v,i)=>header[i+offset]===v);
  return prefix([255,216,255])||prefix([137,80,78,71,13,10,26,10])||
    (prefix([82,73,70,70])&&prefix([87,69,66,80],8));
}
