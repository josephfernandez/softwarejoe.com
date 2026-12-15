import {readFileSync} from 'node:fs';

// One portable file. No libraries, telemetry or remote images.
export function GET(){
  const image=(name:string)=>'data:image/png;base64,'+readFileSync('public/desk/'+name+'.png').toString('base64');
  return new Response(`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Joe &amp; Bill · The moving camera</title>
<style>
*{box-sizing:border-box}
body{background:#fffbf1;color:#103a32;font:1rem/1.5 system-ui,sans-serif;margin:0}
main{max-width:1020px;margin:auto;padding:clamp(14px,3vw,36px)}
a,summary{color:#076150;font-weight:650;text-underline-offset:3px}
small{font-weight:700;letter-spacing:.05em}
h1{font-size:clamp(1.7rem,4vw,2.7rem);line-height:1.1;letter-spacing:-.045em;margin:8px 0}
p{margin:.6rem 0 1rem;max-width:65ch}
.controls,.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px 24px}
.controls{align-items:center;background:#103a32;color:white;padding:14px 20px;border-radius:14px}
label{display:flex;align-items:center;min-height:44px;gap:10px;font-weight:650;cursor:pointer}
label span{margin-left:auto;color:#ffda77}
input{accent-color:#ffd465;cursor:pointer;margin:0}
input[type=range]{width:100%;height:36px}
input[type=checkbox]{width:22px;height:22px}
input:focus-visible{outline:3px solid white;outline-offset:4px}
.pair{margin:14px 0 0}
figure{margin:0}
figcaption{font-weight:650;margin:0 0 6px}
canvas{display:block;width:100%;height:auto;border-radius:12px;background:#112b35}
output{display:block;font-weight:700;font-size:1.12rem;margin:12px 0 0}
summary{cursor:pointer;padding:12px 0}
pre{white-space:pre-wrap;overflow-wrap:anywhere}
@media(max-width:620px){.controls{grid-template-columns:1fr;gap:0;padding:8px 14px}.pair{gap:8px}.pair figcaption{font-size:.87rem}label{min-height:35px}input[type=range]{height:44px}}
</style>
<main>
<small>Software Joe · Image comparison</small>
<h1>Can a camera fool my code?</h1>
<p>Bill hasn’t touched a thing. Slide the picture to the right. How many pixels change? Now put it back at zero and take the donut.</p>
<div class="controls">
  <div><label for="offset">Camera shift <span id="distance">6 pixels</span></label>
  <input id="offset" type="range" min="0" max="12" value="6" step="1"></div>
  <label><input type="checkbox" id="take">Let Bill take the donut</label>
</div>
<div class="pair">
  <figure><figcaption>Second picture</figcaption><canvas width="640" height="640" id="scene" aria-label="Joe’s desk"></canvas></figure>
  <figure><figcaption>Changed pixels</figcaption><canvas width="640" height="640" id="diff" aria-label="Matching pixels turn black"></canvas></figure>
</div>
<output id="result" for="offset take" aria-live="polite">Loading the two pictures…</output>
<details><summary>How does it work?</summary>
<p>The reference is the desk with the donut. The picture on the left is the view we compare against it. I subtract each pixel’s red, green and blue values separately and keep the absolute differences.</p>
<pre>difference = Math.abs(before - after)</pre>
<p>Identical colors produce black. When the camera slips, the left edge has no matching pixels. I leave those columns unchanged and count differences only where the pictures overlap.</p>
<p>You can read the entire program in this file’s page source. Both pictures are built in.</p>
</details>
<a href="https://softwarejoe.com/how-image-comparison-works/">Watch Joe and Bill solve the mystery ↗</a>
<noscript>This experiment needs JavaScript.</noscript>
</main>
<script>
const byId = id => document.getElementById(id);
const scene = byId('scene').getContext('2d', {willReadFrequently:true});
const difference = byId('diff').getContext('2d');
const pictures = [new Image(),new Image()];
async function start(){
  await Promise.all(pictures.map(image => image.decode()));
  scene.drawImage(pictures[0],0,0);
  const before = scene.getImageData(0,0,640,640).data;
  function compare(){
    const offset = byId('offset').valueAsNumber;
    const missing = byId('take').checked;
    byId('distance').textContent = offset + (offset===1?' pixel':' pixels');
    scene.drawImage(pictures[0],0,0);
    scene.drawImage(pictures[missing?1:0],offset,0);
    const frame = scene.getImageData(0,0,640,640);
    const pixels = frame.data;
    let count = 0;
    for(let i=0;i<pixels.length;i+=4){
      for(let k=i;k<i+3;k++)pixels[k]=Math.abs(before[k]-pixels[k]);
      if(pixels[i]||pixels[i+1]||pixels[i+2])count++;
    }
    difference.putImageData(frame,0,0);
    byId('scene').setAttribute('aria-label',missing?'Empty plate on the desk':'Donut on a plate on the desk');
    byId('result').textContent = count.toLocaleString('en-US')+' pixels changed. '+(missing?'The donut is gone.':'Every object stayed put.');
  }
  byId('offset').oninput = byId('take').onchange = compare;
  compare();
}
pictures[0].src='${image('first')}';
pictures[1].src='${image('second')}';
start().catch(()=>byId('result').textContent='Could not load the pictures. Save a new copy and try again.');
</script>
</html>`,{headers:{'Content-Type':'text/html; charset=utf-8'}});
}
