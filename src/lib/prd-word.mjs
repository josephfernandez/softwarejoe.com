import {strToU8,zipSync} from 'fflate';
import {sections,valueFor,guide} from './prd.mjs';

const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns='http://schemas.openxmlformats.org/';
const word=ns+'wordprocessingml/2006/main';
const types=xml+'<Types xmlns="'+ns+'package/2006/content-types">'+
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
  '<Default Extension="xml" ContentType="application/xml"/>'+
  '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'+
  '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
function rel(type,target){
  return xml+'<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+ns+'officeDocument/2006/relationships/'+type+'" Target="'+target+'"/></Relationships>';
}
function style(id,label,size,color,before,bold){
  return '<w:style w:type="paragraph" w:styleId="'+id+'"'+(id==='Normal'?' w:default="1"':'')+'>'+
    '<w:name w:val="'+label+'"/><w:qFormat/><w:pPr>'+(bold?'<w:keepNext/>':'')+
    '<w:spacing w:before="'+before+'" w:after="30" w:line="246" w:lineRule="auto"/>'+
    (id==='Heading1'?'<w:outlineLvl w:val="0"/>':'')+'</w:pPr>'+
    '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>'+(bold?'<w:b/>':'')+
    '<w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/></w:rPr></w:style>';
}
const styles=xml+'<w:styles xmlns:w="'+word+'">'+
  style('Normal','Normal',22,'18372F',0,false)+style('Title','Title',40,'123B32',0,true)+
  style('Heading1','heading 1',23,'09684E',108,true)+style('Source','Source',18,'4A615A',195,false)+'</w:styles>';

function paragraph(type,text){
  const clean=text.replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'')
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const lines=clean.split(/\r\n?|\n/).map(line=>'<w:t xml:space="preserve">'+line+'</w:t>').join('<w:br/>');
  return '<w:p><w:pPr><w:pStyle w:val="'+type+'"/></w:pPr><w:r>'+lines+'</w:r></w:p>';
}
export function docx(data){
  const body=paragraph('Title','Product requirements document')+
    sections.map(s=>paragraph('Heading1',s.label)+paragraph('Normal',valueFor(data,s))).join('')+
    paragraph('Source','Software Joe   /   '+guide);
  const document=xml+'<w:document xmlns:w="'+word+'"><w:body>'+body+
    '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="850" w:right="1080" w:bottom="850" w:left="1080" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>';
  return zipSync({
    '[Content_Types].xml':strToU8(types),'_rels/.rels':strToU8(rel('officeDocument','word/document.xml')),
    'word/document.xml':strToU8(document),'word/styles.xml':strToU8(styles),
    'word/_rels/document.xml.rels':strToU8(rel('styles','styles.xml'))
  },{mtime:new Date(2026,11,13,12),level:6});
}
