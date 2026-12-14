import {strToU8,zipSync} from 'fflate';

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
// Equal writing space for two suppliers on a US Letter page.
function comparisonTable({headers,rows}){
  const widths=[4320,2880,2880];
  const rules=['top','bottom','left','right','insideV','insideH'].map(edge=>
    '<w:'+edge+' w:val="single" w:sz="5" w:color="A0BCB1"/>').join('');
  const margins=['top','left','bottom','right'].map(side=>
    '<w:'+side+' w:w="110" w:type="dxa"/>').join('');
  const grid=widths.map(width=>'<w:gridCol w:w="'+width+'"/>').join('');
  const body=[headers,...rows].map((cells,i)=>{
    if(cells.length!==widths.length)throw new Error('Expected one question and two responses');
    const tr=i===0?'<w:tblHeader/>':'<w:trHeight w:val="795" w:hRule="atLeast"/>';
    const content=cells.map((text,j)=>{
      const fill=i===0?'BEEBD5':j===0?'F0F6F2':'FFFFFF';
      const value=paragraph('Normal',text);
      return '<w:tc><w:tcPr><w:tcW w:w="'+widths[j]+'" w:type="dxa"/>'+
        '<w:shd w:val="clear" w:fill="'+fill+'"/><w:vAlign w:val="center"/></w:tcPr>'+
        (i===0?value.replace('<w:r>','<w:r><w:rPr><w:b/></w:rPr>'):value)+'</w:tc>';
    }).join('');
    return '<w:tr><w:trPr><w:cantSplit/>'+tr+'</w:trPr>'+content+'</w:tr>';
  }).join('');
  return '<w:tbl><w:tblPr><w:tblW w:w="10080" w:type="dxa"/><w:tblBorders>'+rules+
    '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar>'+margins+
    '</w:tblCellMar></w:tblPr><w:tblGrid>'+grid+'</w:tblGrid>'+body+'</w:tbl>';
}

export function wordDocument({title, sections, source, comparison}) {
  const body=paragraph('Title',title)+
    sections.map(([label,text])=>paragraph('Heading1',label)+paragraph('Normal',text)).join('')+
    (comparison?comparisonTable(comparison):'')+paragraph('Source',source);
  const document=xml+'<w:document xmlns:w="'+word+'"><w:body>'+body+
    '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="850" w:right="1080" w:bottom="850" w:left="1080" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>';
  return zipSync({
    '[Content_Types].xml':strToU8(types),'_rels/.rels':strToU8(rel('officeDocument','word/document.xml')),
    'word/document.xml':strToU8(document),'word/styles.xml':strToU8(styles),
    'word/_rels/document.xml.rels':strToU8(rel('styles','styles.xml'))
  },{mtime:new Date(2026,11,13,12),level:6});
}
