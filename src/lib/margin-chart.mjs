import {price} from './pricing.mjs';

// Convert the ratios before rounding currency. Only the example price uses cents.
function rows(mode, inputs){
  return inputs.map(value => ({
    value,
    equivalent:Number((value*100/(mode==='margin'?100-value:100+value)).toFixed(2)),
    sale:price({cost:100,mode,value}).price.toFixed(2)
  }));
}
export const fromMargin=rows('margin',[5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,90]);
export const fromMarkup=rows('markup',[5,10,15,20,25,30,35,40,45,50,60,70,75,80,100,150,200]);
