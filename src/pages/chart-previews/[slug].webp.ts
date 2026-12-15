import type { APIRoute } from 'astro';
import sharp from 'sharp';
import charts from '../../reference-charts.json';

// Keep the PNG download. Serve the same pixels in a smaller format and
// invalidate its URL whenever the original chart changes.
export function getStaticPaths() {
  return Object.entries(charts).map(([chart, {png}])=>({
    params:{slug:chart+'-'+png.slice(0,12)}, props:{chart}
  }));
}

export const GET:APIRoute = async ({props:{chart}}) => {
  const bytes=await sharp('public/'+chart+'.png').webp({lossless:true}).toBuffer();
  return new Response(new Uint8Array(bytes),{headers:{'Content-Type':'image/webp'}});
};
