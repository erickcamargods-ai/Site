// Gera a capa de compartilhamento (1200x630) de cada artigo listado em capas.json.
// A cor segue a do card do artigo na página inicial ("" azul, "ink" escuro, "ceu" azul-claro).
// Uso: node .ferramentas/gerar_capa.js [slug]   (sem slug, gera todas)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const raiz=path.join(__dirname,'..');
const lista=JSON.parse(fs.readFileSync(path.join(__dirname,'capas.json'),'utf8'));
const CSS=`body{margin:0}
.og{width:1200px;height:630px;position:relative;overflow:hidden;background:#3e6488;color:#f3f1ec;box-sizing:border-box;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between;font-family:"Hanken Grotesk",sans-serif}
.topo{font-family:Marcellus,serif;font-size:30px;letter-spacing:.06em;line-height:1}
.topo small{display:block;font-family:"DM Mono",monospace;font-size:14px;letter-spacing:.32em;margin-top:8px;opacity:.85}
.meio{position:relative;z-index:1}
.area{font-family:"DM Mono",monospace;font-size:17px;letter-spacing:.22em;text-transform:uppercase;opacity:.85;margin-bottom:18px}
.t{font-family:Marcellus,serif;font-size:74px;line-height:1.04;max-width:650px}
.t.longo{font-size:62px}
.t em{font-style:normal;color:#c9d7e4}
.a{position:absolute;right:80px;bottom:0;width:330px;height:520px;border-radius:50% 50% 0 0/13% 13% 0 0;background:#2b2420}
.a::before{content:"";position:absolute;inset:20px 20px 0;border-radius:50% 50% 0 0/12% 12% 0 0;border:1.5px solid #c9a962;border-bottom:0}
.rod{font-family:"DM Mono",monospace;font-size:16px;letter-spacing:.08em;opacity:.8;position:relative;z-index:1}
.og.ink{background:#2b2420}.og.ink .a{background:#56789c}
.og.ceu{background:#c9d7e4;color:#2b2420}.og.ceu .t em{color:#3e6488}.og.ceu .a{background:#3e6488}.og.ceu .a::before{display:none}`;
(async()=>{
  const alvo=process.argv[2];const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
  for(const c of lista){ if(alvo&&c.slug!==alvo)continue;
    const longo=c.titulo.replace(/<[^>]+>/g,'').length>34?' longo':'';
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Hanken+Grotesk:wght@400;500&family=DM+Mono&display=block"><style>${CSS}</style></head><body><div class="og ${c.cor}"><div class="topo">ÉRICK CAMARGO<small>ADVOGADO</small></div><div class="meio"><div class="area">${c.area}</div><div class="t${longo}">${c.titulo}</div></div><div class="rod">erickcamargo.adv.br</div><div class="a"></div></div></body></html>`,{waitUntil:'networkidle'});
    await p.evaluate(()=>document.fonts.ready);
    const out=path.join(raiz,'assets','capas',c.slug+'.png');
    await p.locator('.og').screenshot({path:out});console.log('capa:',out);
  }
  await b.close();})();
