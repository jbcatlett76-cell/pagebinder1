export type AIProvider = 'openai'|'anthropic'|'gemini'|'openrouter';
export async function generateAI(opts:{provider:AIProvider; model:string; key:string; prompt:string; system?:string}) {
  const {provider,model,key,prompt,system='You are a careful writing assistant.'}=opts;
  if(!key) throw new Error('Enter an API key first.');
  let res:Response;
  if(provider==='anthropic') {
    res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:1600,system,messages:[{role:'user',content:prompt}]})});
    const data=await res.json(); if(!res.ok) throw new Error(data.error?.message||'Anthropic request failed.'); return data.content?.[0]?.text||'';
  }
  if(provider==='gemini') {
    res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:[{parts:[{text:prompt}]}]})});
    const data=await res.json(); if(!res.ok) throw new Error(data.error?.message||'Gemini request failed.'); return data.candidates?.[0]?.content?.parts?.map((p:any)=>p.text).join('')||'';
  }
  const url=provider==='openrouter'?'https://openrouter.ai/api/v1/chat/completions':'https://api.openai.com/v1/chat/completions';
  res=await fetch(url,{method:'POST',headers:{'content-type':'application/json','authorization':`Bearer ${key}`,...(provider==='openrouter'?{'HTTP-Referer':location.origin,'X-Title':'PageBinder'}:{})},body:JSON.stringify({model,messages:[{role:'system',content:system},{role:'user',content:prompt}],temperature:.7})});
  const data=await res.json(); if(!res.ok) throw new Error(data.error?.message||'AI request failed.'); return data.choices?.[0]?.message?.content||'';
}
