import {feature} from '../lib/acceptance.mjs';
export function GET(){
  return new Response(feature(),{headers:{'Content-Type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="shop-examples.feature"'}});
}
