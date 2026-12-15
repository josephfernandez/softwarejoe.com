// Only consult Exif DateTimeOriginal. A file's last edit is often years later.
// Offsets in the two directories are relative to the TIFF header, inside APP1.
function originalDate(view) {
  if(view.byteLength<8)return null;
  const bytes=view.getUint16(0);
  if(bytes!==0x4949&&bytes!==0x4d4d)return null;
  const little=bytes===0x4949;
  const u16=i=>view.getUint16(i,little),u32=i=>view.getUint32(i,little);
  if(u16(2)!==42)return null;
  function pointer(at,tag,type,count){
    if(!at||at<8||at+2>view.byteLength)return null;
    const n=u16(at);
    if(at+2+n*12>view.byteLength)return null;
    for(let i=at+2;i<at+2+n*12;i+=12){
      if(u16(i)===tag&&u16(i+2)===type&&u32(i+4)===count)return u32(i+8);
    }
    return null;
  }
  const exif=pointer(u32(4),0x8769,4,1);
  const pos=pointer(exif,0x9003,2,20);
  if(!pos||pos<8||pos+20>view.byteLength||view.getUint8(pos+19)!==0)return null;
  const raw=String.fromCharCode(...new Uint8Array(view.buffer,view.byteOffset+pos,19));
  if(!/^\d{4}:\d{2}:\d{2} [\d ]{2}:[\d ]{2}:[\d ]{2}$/.test(raw))return null;
  const date=raw.slice(0,10).replaceAll(':','-');
  if(date<'1900-01-01'||date>'2200-12-31')return null;
  const t=Date.parse(date+'T00:00:00Z');
  return Number.isFinite(t)&&new Date(t).toISOString().startsWith(date)?date:null;
}

export async function photoDate(file){
  // Bound work even for very large photos. Never decode pixels or read GPS tags.
  const header=await file.slice(0,256*1024).arrayBuffer();
  const data=new DataView(header);
  const size=data.byteLength;
  if(size<4||data.getUint16(0)!==0xffd8)return null;
  let i=2;
  while(i+4<=size&&data.getUint8(i)===0xff){
    while(i<size&&data.getUint8(i)===0xff)i++;
    if(i+3>size)break;
    const marker=data.getUint8(i++);
    if(marker===0xda||marker===0xd9)break;
    const length=data.getUint16(i);
    if(length<2||i+length>size)break;
    if(marker===0xe1&&length>=16&&data.getUint32(i+2)===0x45786966&&data.getUint16(i+6)===0){
      const date=originalDate(new DataView(header,i+8,length-8));
      if(date)return date;
    }
    i+=length;
  }
  return null;
}
