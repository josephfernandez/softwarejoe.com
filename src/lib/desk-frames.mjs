// The top square is the first photograph. Each strip below it replaces the
// changed rectangle from the previous frame. All coordinates are in pixels.
export const frames=[
  {left:0,top:0,width:640,height:640,x:0,y:0},
  {left:460,top:51,width:115,height:119,x:0,y:640},
  {left:264,top:479,width:122,height:144,x:115,y:640}
];

export function drawDesk(ctx,sheet,frame){
  for(const {x,y,width,height,left,top} of frames.slice(0,frame+1)){
    ctx.drawImage(sheet,x,y,width,height,left,top,width,height);
  }
}
