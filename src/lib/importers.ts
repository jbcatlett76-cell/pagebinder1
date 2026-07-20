import { Chapter } from '../types';
import { uid, stripHtml } from './helpers';

const decodeRtf = (rtf: string) => rtf
  .replace(/\\par[d]?/g, '\n')
  .replace(/\\'[0-9a-fA-F]{2}/g, m => String.fromCharCode(parseInt(m.slice(2),16)))
  .replace(/\\[a-z]+-?\d* ?/g, '')
  .replace(/[{}]/g, '');

export async function fileToHtml(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'docx') { const mammoth = await import('mammoth'); return (await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() })).value; }
  const text = await file.text();
  if (ext === 'html' || ext === 'htm') return text;
  if (ext === 'rtf') return decodeRtf(text).split('\n').map(p=>`<p>${p}</p>`).join('');
  if (ext === 'md' || ext === 'markdown') {
    return text.split('\n').map(line => {
      if (/^#{1,6}\s/.test(line)) { const n=line.match(/^#+/)![0].length; return `<h${n}>${line.replace(/^#{1,6}\s*/,'')}</h${n}>`; }
      return line.trim() ? `<p>${line}</p>` : '';
    }).join('');
  }
  return text.split(/\n{2,}/).map(p=>`<p>${p.replace(/\n/g,'<br>')}</p>`).join('');
}

export function detectChapters(html: string): Chapter[] {
  const holder = document.createElement('div'); holder.innerHTML = html;
  const heads = [...holder.querySelectorAll('h1,h2')];
  if (!heads.length) {
    const text = stripHtml(html);
    const parts = text.split(/(?=^(?:chapter|prologue|epilogue|part)\s+(?:\d+|[ivxlcdm]+|\w+))/gim).filter(Boolean);
    if (parts.length > 1) return parts.map((p,i)=>{ const [first,...rest]=p.split('\n'); return {id:uid(),title:first.trim()||`Chapter ${i+1}`,content:`<p>${rest.join('\n').replace(/\n/g,'<br>')}</p>`,notes:'',kind:'body',includeToc:true}; });
    return [{id:uid(),title:'Chapter 1',content:html,notes:'',kind:'body',includeToc:true}];
  }
  const chapters: Chapter[] = [];
  heads.forEach((head,i)=>{
    const nodes: string[]=[]; let node=head.nextSibling; const next=heads[i+1];
    while(node && node!==next){ if(node instanceof HTMLElement) nodes.push(node.outerHTML); else if(node.textContent?.trim()) nodes.push(`<p>${node.textContent}</p>`); node=node.nextSibling; }
    chapters.push({id:uid(),title:head.textContent?.trim()||`Chapter ${i+1}`,content:nodes.join(''),notes:'',kind:'body',includeToc:true});
  });
  return chapters;
}
