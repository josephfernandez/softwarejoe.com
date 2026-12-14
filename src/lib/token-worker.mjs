import {compare} from './token-count.mjs';
self.onmessage=({data:{key,text}})=>{
  try{self.postMessage({key,result:compare(text)})}
  catch{self.postMessage({key,error:true})}
};
