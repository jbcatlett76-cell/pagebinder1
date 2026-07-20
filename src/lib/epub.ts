import JSZip from 'jszip';
import { FormatterProject } from '../types';
import { download, escapeHtml } from './helpers';

export async function exportEpub(book: FormatterProject) {
  const zip = new JSZip();
  zip.file('mimetype','application/epub+zip',{compression:'STORE'});
  zip.folder('META-INF')!.file('container.xml',`<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`);
  const oebps = zip.folder('OEBPS')!;
  const items:string[]=[]; const spine:string[]=[]; const nav:string[]=[];
  book.chapters.forEach((c,i)=>{
    const file=`chapter-${i+1}.xhtml`; const id=`c${i+1}`;
    items.push(`<item id="${id}" href="${file}" media-type="application/xhtml+xml"/>`); spine.push(`<itemref idref="${id}"/>`);
    if(c.includeToc!==false) nav.push(`<li><a href="${file}">${escapeHtml(c.title)}</a></li>`);
    oebps.file(file,`<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>${escapeHtml(c.title)}</title><link rel="stylesheet" href="style.css" type="text/css"/></head><body><section><h1>${escapeHtml(c.title)}</h1>${c.content}</section></body></html>`);
  });
  oebps.file('style.css',`body{font-family:serif;line-height:1.55;margin:5%}h1{text-align:center;page-break-before:always}p{text-indent:1.4em;margin:.2em 0}`);
  oebps.file('nav.xhtml',`<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><h1>Contents</h1><ol>${nav.join('')}</ol></nav></body></html>`);
  items.push('<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>','<item id="css" href="style.css" media-type="text/css"/>');
  oebps.file('content.opf',`<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" unique-identifier="book-id" version="3.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="book-id">urn:uuid:${book.id}</dc:identifier><dc:title>${escapeHtml(book.title)}</dc:title><dc:creator>${escapeHtml(book.author)}</dc:creator><dc:language>${escapeHtml(book.language||'en')}</dc:language><meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d{3}Z$/,'Z')}</meta></metadata><manifest>${items.join('')}</manifest><spine>${spine.join('')}</spine></package>`);
  download(`${book.title||'book'}.epub`, await zip.generateAsync({type:'blob',mimeType:'application/epub+zip'}));
}
