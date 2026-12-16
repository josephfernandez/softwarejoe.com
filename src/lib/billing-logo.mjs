// Drafts keep only a small grid of pixels. No image metadata, file names or URLs.
const maxWidth = 432, maxHeight = 160;
export const fileLimit = 440000;

export function draftLogo(data, bytes) {
  const {logo} = data;
  if (logo === undefined && bytes <= 64000) return {};
  const {width, height, pixels} = logo ?? {};
  if (!Number.isInteger(width) || width < 1 || width > maxWidth ||
      !Number.isInteger(height) || height < 1 || height > maxHeight ||
      typeof pixels !== 'string' || pixels.length !== 4*Math.ceil(width*height*4/3) ||
      bytes > 64000 + pixels.length) throw Error('Invalid logo');
  const raw = atob(pixels);
  if (raw.length !== width*height*4 || btoa(raw) !== pixels) throw Error('Invalid pixels');
  return {logo:{width,height,pixels}};
}

export function drawLogo(canvas, logo) {
  const {width, height, pixels} = logo;
  canvas.width = width;
  canvas.height = height;
  const rgba = Uint8ClampedArray.from(atob(pixels), c=>c.charCodeAt(0));
  canvas.getContext('2d').putImageData(new ImageData(rgba,width,height),0,0);
}

export async function readLogo(file) {
  if (!file.size || file.size > 5000000) throw Error('Choose a PNG or JPEG up to 5 MB.');
  const header = new Uint8Array(await file.slice(0,8).arrayBuffer());
  const png = [137,80,78,71,13,10,26,10].every((n,i)=>header[i]===n);
  if (!png && !(header[0]===255 && header[1]===216 && header[2]===255))
    throw Error('Choose a PNG or JPEG image.');
  const url = URL.createObjectURL(file.slice(0,file.size,png?'image/png':'image/jpeg'));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const w = image.naturalWidth, h = image.naturalHeight;
    if (!w || !h || w*h > 16000000) throw Error();
    const scale = Math.min(1,maxWidth/w,maxHeight/h);
    const canvas = document.createElement('canvas');
    const width = canvas.width = Math.max(1,Math.round(w*scale));
    const height = canvas.height = Math.max(1,Math.round(h*scale));
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image,0,0,width,height);
    const bytes = ctx.getImageData(0,0,width,height).data;
    let raw = '';
    for (let i=0;i<bytes.length;i+=8192) raw += String.fromCharCode(...bytes.subarray(i,i+8192));
    return {width,height,pixels:btoa(raw)};
  } catch {
    throw Error('Try another PNG or JPEG up to 16 megapixels.');
  } finally {
    URL.revokeObjectURL(url);
  }
}
