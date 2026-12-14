import * as newer from 'gpt-tokenizer/encoding/o200k_base';
import * as older from 'gpt-tokenizer/encoding/cl100k_base';
import newerBytes from 'gpt-tokenizer/bpeRanks/o200k_base';
import olderBytes from 'gpt-tokenizer/bpeRanks/cl100k_base';

// Some tokens end inside a UTF-8 character. Join adjacent IDs only until
// we reach a character boundary. Keep the original IDs for inspection.
function inspect(text,codec,ranks){
  const ids=codec.encode(text,{disallowedSpecial:new Set()});
  codec.clearMergeCache();
  const groups=[];
  const utf8=new TextEncoder();
  const decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
  let start=0,bytes=[];
  for(let i=0;i<ids.length;i++){
    const part=ranks[ids[i]];
    if(!bytes.length&&typeof part==='string'){
      groups.push({text:part,ids:[ids[i]]});
    }else{
      bytes.push(...(typeof part==='string'?utf8.encode(part):part));
      // Skip incomplete sequences until a whole code point is available.
      let lead=bytes.length-1;
      while(lead>=0&&(bytes[lead]&192)===128)lead--;
      const b=bytes[lead],size=b<128?1:b<224?2:b<240?3:4;
      if(bytes.length-lead<size)continue;
      groups.push({text:decoder.decode(Uint8Array.from(bytes)),ids:ids.slice(start,i+1)});
      bytes=[];
    }
    start=i+1;
    if(start>=48)break;
  }
  if(bytes.length)throw new Error('Incomplete UTF-8 group');
  return {ids,groups,shown:start};
}
export function compare(text){
  if(typeof text!=='string'||text.length>20000)throw new RangeError('Check input length');
  return [inspect(text,newer,newerBytes),inspect(text,older,olderBytes)];
}
