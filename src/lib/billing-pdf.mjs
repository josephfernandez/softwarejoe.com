import {PDFDocument, StandardFonts, rgb} from 'pdf-lib';

// Only the reviewed, customer-facing fields are passed here. Never reopen the draft.
export async function billingPdf({title,logo,reference,from,recipient,to,items,totals,memo}) {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setCreator('Software Joe');
  const brand = logo ? await doc.embedPng(logo) : null;
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const chars = new Set(regular.getCharacterSet());
  const ink = rgb(.07,.19,.16), green = rgb(.04,.36,.26), muted = rgb(.28,.37,.34);
  const pale = rgb(.92,.97,.94), rule = rgb(.82,.88,.85);
  const left = 42, right = 570, bottom = 730;
  let page, y;

  // Keep standard text selectable. For other scripts use the browser's shaping and fonts.
  const supported = text => Array.from(text).every(c=>chars.has(c.codePointAt(0)));
  const measure = document.createElement('canvas').getContext('2d');
  const fontCSS = (size,font) => (font===bold?'bold ':'')+size+'px Arial, sans-serif';
  function width(text,size,font) {
    if (supported(text)) return font.widthOfTextAtSize(text,size);
    measure.font = fontCSS(size*4,font);
    return measure.measureText(text).width/4;
  }
  async function draw(text,x,base,size=10,font=regular,color=ink,alignRight=false) {
    if (!text) return;
    const w = width(text,size,font);
    if (alignRight) x-=w;
    if (supported(text)) {
      page.drawText(text,{x,y:792-base,size,font,color});
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((w+8)*4);
    canvas.height = Math.ceil(size*2*4);
    const ctx = canvas.getContext('2d');
    ctx.font = fontCSS(size*4,font);
    ctx.fillStyle = '#12332a';
    ctx.fillText(text,16,size*5);
    const blob = await new Promise(resolve=>canvas.toBlob(resolve));
    if (!blob) throw Error('Could not draw text');
    const image = await doc.embedPng(await blob.arrayBuffer());
    page.drawImage(image,{x:x-4,y:792-base+size*1.25-canvas.height/4,width:canvas.width/4,height:canvas.height/4});
  }
  function wrap(text,max,size=10,font=regular) {
    const lines=[];
    for (const para of text.replace(/\r\n?/g,'\n').replace(/\t/g,'    ').split('\n')) {
      let line='';
      for (const token of para.match(/\s+|\S+/gu) ?? []) {
        if (width(line+token,size,font)<=max) { line+=token; continue; }
        if (line.trim()) lines.push(line.trimEnd());
        line='';
        if (!token.trim()) continue;
        const parts = typeof Intl.Segmenter === 'function'
          ? Array.from(new Intl.Segmenter().segment(token),s=>s.segment) : [...token];
        for (const part of parts) {
          if (width(line+part,size,font)>max) {
            if (!line || width(part,size,font)>max) throw Error('Text too wide');
            lines.push(line);
            line='';
          }
          line+=part;
        }
      }
      lines.push(line.trimEnd());
    }
    return lines;
  }
  const band = (top,height,color=rule) => page.drawRectangle({x:left,y:792-top-height,width:right-left,height,color});
  async function start() {
    page = doc.addPage([612,792]);
    band(36,3,green);
    if (brand) {
      const size = brand.scaleToFit(108,40);
      page.drawImage(brand,{x:left,y:792-50-size.height,...size});
    }
    await draw(title,left,brand?123:74,28,bold,ink);
    const info=wrap(reference,300);
    y=58;
    for (const line of info) {
      await draw(line,right,y,10,regular,ink,true);
      y+=14;
    }
    y=Math.max(brand?152:103,y+17);
  }
  await start();
  const parties=[wrap(from,238),wrap(to,238)];
  for (let i=0;i<Math.max(...parties.map(p=>p.length));i++) {
    if (!i || y+15>bottom) {
      if (i) await start();
      await draw('FROM',left,y,9,bold,green);
      await draw(recipient.toUpperCase(),312,y,9,bold,green);
      y+=20;
    }
    await draw(parties[0][i],left,y);
    await draw(parties[1][i],312,y);
    y+=14;
  }
  y+=14;
  const columns=[52,334,431,560];
  async function headings() {
    band(y,27,pale);
    for (const [i,label] of ['Item','Qty','Price','Amount'].entries()) {
      await draw(label,columns[i],y+17,9,bold,green,i>0);
    }
    y+=27;
  }
  let needsHead=true;
  for (const [item,...numbers] of items) {
    const lines=wrap(item,206);
    const height=lines.length*14+16;
    if (y+height+(needsHead?27:0)>bottom) { await start(); needsHead=true; }
    if (needsHead) { await headings(); needsHead=false; }
    for (const [i,line] of lines.entries()) await draw(line,columns[0],y+19+i*14);
    for (const [i,value] of numbers.entries()) {
      const size=Math.min(10,10*([62,89,122][i])/width(value,10,regular));
      await draw(value,columns[i+1],y+19,size,regular,ink,true);
    }
    y+=height;
    band(y,.6);
  }
  if (y+22*totals.length+36>bottom) await start();
  y+=16;
  for (const [i,[label,value]] of totals.entries()) {
    const last=i===totals.length-1;
    if (last) band(y,36,pale);
    const baseline=y+(last?23:14);
    await draw(label,298,baseline,last?11:10,last?bold:regular,last?green:muted);
    await draw(value,560,baseline,last?13:10,last?bold:regular,ink,true);
    y+=last?36:22;
  }
  if (memo.trim()) {
    y+=32;
    const lines=wrap(memo,524);
    for (const [i,line] of lines.entries()) {
      if (!i || y+14>bottom) {
        if (y+34>bottom) await start();
        await draw(title==='Invoice'?'PAYMENT INSTRUCTIONS OR NOTES':'SCOPE AND EXCLUSIONS',left,y,9,bold,green);
        y+=20;
      }
      await draw(line,left,y);
      y+=14;
    }
  }
  for (const [i,sheet] of doc.getPages().entries()) {
    page=sheet;
    band(747,.6);
    await draw('Amounts in USD',left,765,9,regular,muted);
    await draw('Page '+(i+1)+' of '+doc.getPageCount(),right,765,9,regular,muted,true);
  }
  return doc.save();
}
