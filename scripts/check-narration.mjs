// Website videos need an English narration track and synchronized captions.
// Checking an encoded audio stream cannot establish that the words are correct.
// Transcribe and review the final mix as part of the editorial check.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
const files=readdirSync('dist',{recursive:true});
const media=files.filter(f=>/\.(mp4|mov|webm|m4v)$/i.test(f));
const documents=files.filter(f=>f.endsWith('.html')).map(f=>readFileSync(join('dist',f),'utf8'));
function boxes(data,type){
  const out=[];
  for(let i=0;i+8<=data.length;){
    const size=data.readUInt32BE(i);
    assert.ok(size>=8&&i+size<=data.length,'Check the media container header');
    if(data.toString('ascii',i+4,i+8)===type)out.push(data.subarray(i+8,i+size));
    i+=size;
  }
  return out;
}
function one(data,type){
  const parts=boxes(data,type);
  assert.equal(parts.length,1,'Missing or repeated '+type);
  return parts[0];
}
function duration(box){
  assert.equal(box[0],0);
  return box.readUInt32BE(16)/box.readUInt32BE(12);
}
const seconds=stamp=>stamp.split(':').reduce((sum,n)=>sum*60+Number(n),0);
for(const f of media){
  assert.ok(/\.mp4$/i.test(f),'Add narration verification for this format: '+f);
  const file='/'+f.replaceAll('\\','/');
  const mp4=readFileSync(join('dist',f));
  const movie=one(mp4,'moov');
  const length=duration(one(movie,'mvhd'));
  const audio=boxes(movie,'trak').map(t=>one(t,'mdia')).find(m=>one(m,'hdlr').toString('ascii',8,12)==='soun');
  assert.ok(audio,'Missing narration in '+f);
  assert.ok(Math.abs(duration(one(audio,'mdhd'))-length)<.25,'Audio duration mismatch');
  const samples=one(one(one(audio,'minf'),'stbl'),'stsz');
  assert.ok(samples.readUInt32BE(8)>0,'Empty audio stream');
  const captions=file.replace(/\.mp4$/i,'.en.vtt');
  const vtt=readFileSync('dist'+captions,'utf8').replaceAll('\r','');
  assert.ok(vtt.startsWith('WEBVTT\n'));
  const cues=[...vtt.matchAll(/^(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})\n(\S[^\n]*)/gm)];
  assert.ok(cues.length>0,'Missing English narration cues');
  let end=0;
  for(const [,from,to] of cues){
    assert.ok(seconds(from)>=end&&seconds(from)<seconds(to)&&seconds(to)<=length,'Invalid cue in '+f);
    end=seconds(to);
  }
  const players=documents.flatMap(html=>[...html.matchAll(/<video\b[\s\S]*?<\/video>/g)].map(m=>m[0])).filter(s=>s.includes('src="'+file+'"'));
  assert.ok(players.length);
  for(const p of players){
    assert.ok(p.includes('kind="captions"')&&p.includes('src="'+captions+'"')&&p.includes('srclang="en"'));
    assert.doesNotMatch(p,/<video\b[^>]*\s(?:muted|autoplay)\b/);
  }
  console.log(file+' audio and '+cues.length+' English captions verified for '+length+' seconds.');
}
