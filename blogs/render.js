// Explicit allowlist — no scripts, event handlers, embedded frames or arbitrary styling.
function cleanArticle(html, imageResolver = p=>p, linkResolver = p=>p) {
  const parsed = new DOMParser().parseFromString(String(html||''),'text/html');
  const out = document.createElement('div');
  const tags = new Set(['P','DIV','BR','H2','H3','H4','BLOCKQUOTE','UL','OL','LI','STRONG','B','EM','I','U','S','A','IMG','HR','FIGURE','FIGCAPTION','CODE','PRE']);
  const blocked = new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH','FORM','INPUT','VIDEO','AUDIO','TEMPLATE']);
  const local = p=>/^[a-zA-Z0-9][a-zA-Z0-9_./% -]*$/.test(p)&&!p.includes('..')&&!p.includes('//');
  const url = (v, image=false)=>{v=String(v||'').trim();return /^https?:\/\//i.test(v)||(!image&&/^mailto:/i.test(v))||local(v)?v:null};
  function copy(node,parent){
    if(node.nodeType===3){parent.append(document.createTextNode(node.textContent));return}
    if(node.nodeType!==1||blocked.has(node.tagName))return;
    if(!tags.has(node.tagName)){for(const c of node.childNodes)copy(c,parent);return}
    const next=document.createElement(node.tagName.toLowerCase());
    if(node.tagName==='A'){const href=url(node.getAttribute('href'));if(href){next.setAttribute('href',linkResolver(href));if(/^https?:/i.test(href)){next.target='_blank';next.rel='noopener noreferrer'}}}
    if(node.tagName==='IMG'){const src=url(node.getAttribute('src'),true);if(!src)return;next.setAttribute('src',imageResolver(src));next.alt=node.getAttribute('alt')||'';next.loading='lazy'}
    for(const c of node.childNodes)copy(c,next);
    parent.append(next);
  }
  for(const n of parsed.body.childNodes)copy(n,out);
  return out;
}
