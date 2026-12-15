import {drawDesk,frames} from './desk-frames.mjs';
import {layout, differences, validFormat, maxPixels} from './combine-images.mjs';

const el=(id:string)=>document.getElementById(id)!;
const field=(id:string)=>el(id) as HTMLInputElement;
const button=(id:string)=>el(id) as HTMLButtonElement;
const studio=el('studio'), canvas=el('combined') as HTMLCanvasElement;
const files=field('files');
const modes=Array.from(studio.querySelectorAll<HTMLButtonElement>('[data-mode]'));
const used=new Set<string>();
type Photo=HTMLImageElement|HTMLCanvasElement;
let photos:Photo[]=[];
let mode='across', sample=false, target=-1, version=0, busy=false;
let pendingFrame=0;
function log(action:string){
  if(used.has(action))return;
  used.add(action);
  (window as Window & {gtag?:(...args:string[])=>void}).gtag?.('event','combine_'+action);
}

function ready(){
  button('first').hidden=sample||!photos.length;
  button('second').hidden=sample||photos.length<2;
  button('swap').disabled=photos.length!==2||busy;
  button('first').disabled=!photos.length||busy;
  button('second').disabled=photos.length!==2||busy;
  button('swap').hidden=photos.length<2;
  button('save').disabled=photos.length!==2||canvas.hidden||busy;
  button('choose').textContent=photos.length===1?'Add second picture':'Choose two pictures';
  el('clear').hidden=sample||(!photos.length&&!busy);
  el('example').hidden=sample||busy;
}
function resetCanvas(){
  canvas.hidden=true;
  canvas.width=canvas.height=1;
  el('empty').hidden=false;
  el('empty').textContent=photos.length===1?'Add one more picture.':'Choose or drop two pictures here.';
  el('size').textContent='';
}
function render(){
  el('problem').textContent=el('result').textContent='';
  const diff=mode==='diff';
  modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  el('difference').hidden=!diff;
  el('options').hidden=diff;
  const format=field('format').value;
  button('save').textContent='Download '+format;
  el('source').textContent=sample?'Demo · What vanished?':photos.length===2?'Your pictures':photos.length?'First picture ready':'';
  const [a,b]=photos;
  resetCanvas();
  if(!a){ready();return}
  try{
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)throw Error('This browser can’t draw a preview.');
    if(!b){
      const scale=Math.min(1,800/Math.max(a.width,a.height));
      canvas.width=Math.max(1,Math.round(a.width*scale));
      canvas.height=Math.max(1,Math.round(a.height*scale));
      ctx.drawImage(a,0,0,canvas.width,canvas.height);
      el('size').textContent=a.width+' × '+a.height;
      canvas.setAttribute('aria-label','First picture');
    }else if(diff){
      if(a.width!==b.width||a.height!==b.height)
        throw Error('Changes needs equal sizes. These are '+a.width+' × '+a.height+' and '+b.width+' × '+b.height+'. Select Side by side or Stack to combine them.');
      if(a.width>4096||a.height>4096||a.width*a.height>maxPixels)
        throw Error('Too large for a full-resolution comparison. Choose Side by side or Stack.');
      canvas.width=a.width;
      canvas.height=a.height;
      const read=(image:Photo)=>{
        ctx.clearRect(0,0,a.width,a.height);
        ctx.drawImage(image,0,0);
        return ctx.getImageData(0,0,a.width,a.height);
      };
      const first=read(a),last=read(b);
      const changed=differences(first.data,last.data,Number(field('tolerance').value));
      ctx.putImageData(first,0,0);
      const summary=changed.toLocaleString('en-US')+' of '+(a.width*a.height).toLocaleString('en-US')+' pixels highlighted.';
      el('result').textContent=(sample&&field('tolerance').value==='0'?'Bill took the donut. ':'')+summary;
      canvas.setAttribute('aria-label','Pixel map. '+summary);
    }else{
      const plan=layout(a,b,mode==='stack',field('labels').checked,field('gap').checked);
      canvas.width=plan.width;
      canvas.height=plan.height;
      const stacked=mode==='stack';
      if(format==='JPG'){
        ctx.fillStyle='#fff';
        ctx.fillRect(0,0,canvas.width,canvas.height);
      }else if(field('gap').checked){
        const first=plan.boxes[0],last=plan.boxes[1];
        ctx.fillStyle='#fff';
        if(stacked)ctx.fillRect(0,first.y+first.h,canvas.width,last.y-plan.strip-first.y-first.h);
        else ctx.fillRect(first.w,0,last.x-first.w,canvas.height);
      }
      ctx.imageSmoothingQuality='high';
      for(const [i,box] of plan.boxes.entries()){
        const {x,y,w,h}=box;
        ctx.drawImage(photos[i],x,y,w,h);
        if(plan.strip){
          ctx.fillStyle='#142f2b';
          ctx.fillRect(x,y-plan.strip,w,plan.strip);
          ctx.fillStyle='#fff';
          ctx.textAlign='center';
          ctx.textBaseline='middle';
          ctx.font='bold '+Math.round(plan.strip*.54)+'px sans-serif';
          ctx.fillText(i?'After':'Before',x+w/2,y-plan.strip/2,w*.94);
        }
      }
      canvas.setAttribute('aria-label',sample?'Two pictures of Joe’s desk. Check the plate next to the phone.':
        stacked?'Two images stacked vertically':'Two pictures side by side');
    }
    if(b)el('size').textContent=canvas.width+' × '+canvas.height+' px';
    canvas.hidden=false;
    el('empty').hidden=true;
  }catch(err){
    resetCanvas();
    el('empty').textContent='Preview unavailable';
    el('problem').textContent=err instanceof Error?err.message:'Try smaller pictures.';
  }
  ready();
}
async function openImage(file:File|string){
  const image=new Image();
  if(typeof file!=='string'){
    if(file.size>20_000_000)throw Error('Choose a file under 20 MB.');
    if(!validFormat(new Uint8Array(await file.slice(0,12).arrayBuffer())))throw Error('Choose a JPG, PNG or WebP image.');
  }
  const url=typeof file==='string'?file:URL.createObjectURL(file);
  try{
    image.src=url;
    try{await image.decode()}catch{throw Error('Couldn’t open this picture. Try another JPG, PNG or WebP.')}
    if(!image.width||!image.height||image.width*image.height>24_000_000||Math.max(image.width,image.height)>65535)
      throw Error('Use a picture up to 24 million pixels and 65,535 pixels per side.');
    return image;
  }finally{
    if(typeof file!=='string')URL.revokeObjectURL(url);
  }
}
async function deskPair():Promise<Photo[]>{
  try{
    const sheet=await openImage('/desk/frames.webp');
    if(sheet.width!==frames[0].width||sheet.height!==Math.max(...frames.map(f=>f.y+f.height)))
      throw Error('Unexpected desk dimensions');
    return [0,1].map(frame=>{
      const photo=document.createElement('canvas');
      photo.width=frames[0].width;
      photo.height=frames[0].height;
      const ctx=photo.getContext('2d');
      if(!ctx)throw Error('Couldn’t draw the sample.');
      drawDesk(ctx,sheet,frame);
      return photo;
    });
  }catch{
    return Promise.all(['/desk/first.png','/desk/second.png'].map(openImage));
  }
}

async function load(items:File[]|null,index=-1){
  if(items?.length===0)return;
  const demo=items===null;
  const starting=demo&&!photos.length;
  cancelAnimationFrame(pendingFrame);
  const request=++version;
  busy=true;
  ready();
  el('problem').textContent='';
  if(starting){
    el('clear').hidden=true;
    // Reserve the action row so Download stays put as the example appears.
    button('swap').hidden=false;
    el('source').textContent='Loading Joe’s example…';
    el('result').textContent='';
  }else el('result').textContent='Opening pictures…';
  try{
    const loaded:Photo[]=demo?await deskPair():[];
    if(request!==version)return;
    if(items){
      if(items.length>2||(index>=0&&items.length!==1))throw Error(index<0?'Choose one or two pictures.':'Choose one replacement picture.');
      for(const item of items){
        loaded.push(await openImage(item));
        if(request!==version)return;
      }
    }
    if(index>=0&&!sample){
      photos[index]=loaded[0];
    }else if(!sample&&photos.length===1&&loaded.length===1){
      photos.push(loaded[0]);
    }else photos=loaded;
    sample=demo;
    // Keep choices made while the first example was arriving.
    if(demo&&!starting)resetSettings();
    if(!demo){
      field('tolerance').value='0';
      el('amount').textContent='0';
    }
    render();
    if(!demo&&photos.length===2){
      log('pair');
      if(mode==='diff'&&!canvas.hidden)log('changes');
    }
  }catch(err){
    if(request===version){
      render();
      el('problem').textContent=err instanceof Error?err.message:'Try another picture.';
    }
  }finally{
    if(request===version){busy=false;ready()}
  }
}
function resetSettings(){
  mode='across';
  field('gap').checked=field('labels').checked=false;
  field('tolerance').value='0';
  el('amount').textContent='0';
  field('format').value='PNG';
}
function select(index=-1){
  target=index;
  files.multiple=index<0;
  files.click();
}
files.onchange=()=>{
  const list=Array.from(files.files??[]);
  files.value='';
  void load(list,target);
};
button('choose').onclick=()=>select();
button('first').onclick=()=>select(0);
button('second').onclick=()=>select(1);
button('swap').onclick=()=>{photos.reverse();render()};
button('clear').onclick=()=>{
  version++;
  busy=false;
  photos=[];
  sample=false;
  resetSettings();
  render();
  button('choose').focus();
};
for(const btn of modes)btn.onclick=()=>{
  mode=btn.dataset.mode!;
  render();
  if(mode==='diff'&&!canvas.hidden&&photos.length===2)log(sample?'demo':'changes');
};
for(const key of ['labels','gap','format'])field(key).onchange=render;
field('tolerance').oninput=()=>{
  el('amount').textContent=field('tolerance').value;
  cancelAnimationFrame(pendingFrame);
  pendingFrame=requestAnimationFrame(render);
};
studio.ondragover=e=>{e.preventDefault();studio.classList.add('drag')};
studio.ondragleave=()=>studio.classList.remove('drag');
studio.ondrop=e=>{
  e.preventDefault();
  studio.classList.remove('drag');
  void load(Array.from(e.dataTransfer?.files??[]));
};
button('save').onclick=()=>{
  const request=version;
  const format=field('format').value;
  const kind=mode==='diff'?'pixel-changes':'combined';
  const action=sample?'sample_save':'export';
  canvas.toBlob(blob=>{
    if(request!==version)return;
    if(!blob){el('problem').textContent='The file could not be created. Try smaller pictures.';return}
    const anchor=document.createElement('a');
    anchor.download=kind+'.'+format.toLowerCase();
    anchor.href=URL.createObjectURL(blob);
    anchor.click();
    setTimeout(()=>URL.revokeObjectURL(anchor.href),30000);
    log(action);
  },format==='PNG'?'image/png':'image/jpeg',.94);
};
function demo(){void load(null)}
button('example').onclick=demo;
studio.hidden=false;
render();
demo();
