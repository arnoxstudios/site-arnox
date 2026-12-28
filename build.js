const fs=require('fs'),path=require('path');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const todos=read('mods.json'),cfg=read('config.json'),out='dist';
const temLink=m=>!!(m.download||(m.downloads||[]).some(d=>d.link));
const mods=todos.filter(m=>temLink(m)&&!m.oculto);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slug=s=>s.normalize('NFD').replace(/[^\w ]/g,'').trim().replace(/ +/g,'-').toLowerCase();
const cli=cfg.adsenseCliente,urls=[];
const ad=cli&&cfg.adsenseBloco?`<div class="ad"><ins class="adsbygoogle" style="display:block;width:100%" data-ad-client="${cli}" data-ad-slot="${cfg.adsenseBloco}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script></div>`:'';
const write=(f,t)=>{const p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t)};
const fonte=m=>m.fonte?` style="font-family:'${esc(m.fonte)}',Figtree,sans-serif"`:'';
const fontes=[...new Set(mods.map(m=>m.fonte).filter(Boolean))].map(f=>`<link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(f)}&display=swap" rel="stylesheet">`).join('');
function page(url,title,desc,body,comAds){
 if(!comAds&&ad)body=body.split(ad).join('');
 urls.push(url);
 const tab=(h,t)=>`<a href="${h}"${h===url?' class="on"':''}>${t}</a>`;
 write(url+'index.html',`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${cfg.url}${url}"><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&display=swap" rel="stylesheet"><link rel="stylesheet" href="/style.css">${fontes}${cli?`<meta name="google-adsense-account" content="${cli}">`:''}${cli&&comAds?`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cli}" crossorigin="anonymous"></script>`:''}</head><body><header><nav><a class="brand" href="/"><img src="/img/logo.png" alt="ARNØX"></a></nav></header><div class="page" style="display:block;max-width:900px"><main>${body}</main></div><footer><a href="/instalar/">Como instalar</a><a href="/sobre/">Sobre</a><a href="/contato/">Contato</a><a href="/privacidade/">Privacidade</a><a href="/termos/">Termos</a></footer><div class="tabs">${tab('/','Início')}${tab('/pesquisa/','Pesquisa')}${tab('/sobre/','Sobre')}</div></body></html>`);
}
const art=(m,t='')=>`<div class="art" style="--l:${16+mods.indexOf(m)*11%24}%${m.imagem?`;background-image:url('/${esc(m.imagem)}')`:''}"><b${fonte(m)}>${esc(t)}</b></div>`;
const info=m=>esc(m.versoes||'Lançado em '+m.ano);
const link=m=>`/mod/${slug(m.nome)}/`;
const item=m=>`<a class="item" data-n="${slug(m.nome)}" data-a="${m.ano}" href="${link(m)}">${art(m,m.imagem?'':m.nome[0])}<span><b${fonte(m)}>${esc(m.nome)}</b><small>${info(m)}</small><span class="tag">${m.ano}</span></span></a>`;
const cols=(t,l)=>l.length?`<h2>${t}</h2><div class="cols">${l.map(item).join('')}</div>${ad}`:'';
const years=[...new Set(mods.map(m=>m.ano))].sort((a,b)=>b-a);
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out);
fs.cpSync('img',out+'/img',{recursive:true});fs.copyFileSync('style.css',out+'/style.css');
page('/','ARNØX | Mods para Proton Bus','Mapas e mods para Proton Bus criados pela ARNØX.',
 `<div class="chips">${years.map(y=>`<a href="/pesquisa/#${y}">${y}</a>`).join('')}</div><div class="row">${mods.slice(0,4).map(m=>`<a class="hero" href="${link(m)}">${art(m,m.nome)}<div class="cap"><span><b>${esc(m.nome)}</b><small>${info(m)}</small></span><span class="pill">Ver</span></div></a>`).join('')}</div>${ad}`+years.map(y=>cols('Lançamentos de '+y,mods.filter(m=>m.ano===y))).join(''));
page('/pesquisa/','Pesquisar mods | ARNØX','Busque os mods da ARNØX por nome ou ano.',
 `<h1>Pesquisa</h1><div class="tools"><input id="q" placeholder="Nome ou ano" aria-label="Buscar mod"></div><div class="list">${mods.map(item).join('')}</div>${ad}<script>const q=document.getElementById('q');function f(){const t=q.value.normalize('NFD').replace(/[^\\w ]/g,'').trim().replace(/ +/g,'-').toLowerCase();document.querySelectorAll('.item').forEach(i=>i.classList.toggle('hide',!(i.dataset.n.includes(t)||i.dataset.a===t)))}q.oninput=f;q.value=location.hash.slice(1);f()</script>`);
const previa=process.env.PREVIA;
const yt=v=>{const t=String(v||'').trim(),r=t.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/);return r?r[1]:/^[\w-]{11}$/.test(t)?t:''};
const square=m=>`<div class="art" style="--l:${16+mods.indexOf(m)*11%24}%${m.icone?`;background-image:url('/${esc(m.icone)}')`:''}"><b>${m.icone?'':esc(m.nome[0])}</b></div>`;
for(const m of mods){
 const shots=(yt(m.video)?`<iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube.com/embed/${yt(m.video)}" title="Vídeo de ${esc(m.nome)}" allowfullscreen></iframe>`:'')+(m.prints||[]).map(p=>`<img src="/${esc(p)}" alt="Print de ${esc(m.nome)}" loading="lazy">`).join('');
 const holders=previa?'<div class="ph">Vídeo ou print 1</div><div class="ph">Print 2</div>':'';
 page(link(m),m.nome+' para Proton Bus | ARNØX',m.descricao||`Mod ${m.nome} para Proton Bus.`,
 `<div class="top"><a class="back" href="/" aria-label="Voltar">←</a>${art(m)}</div><div class="title"><b>ARNØX</b><h1${fonte(m)}>${esc(m.nome)}</h1></div>
<div class="meta">${square(m)}<div><b>${esc(m.versoes||'Única')}</b><small>Versões</small></div><div><b>${m.ano}</b><small>Lançamento</small></div>${m.tamanho?`<div><b>${esc(m.tamanho)}</b><small>Tamanho</small></div>`:''}<div><b>Proton Bus</b><small>Jogo</small></div></div>
${(()=>{const l=(m.downloads||[]).filter(d=>d.link);if(!l.length&&m.download)l.push({nome:'',link:m.download});return l.length?l.map(d=>`<a class="btn" style="margin-bottom:10px" href="${esc(d.link)}" rel="noopener">Baixar${d.nome?' '+esc(d.nome):''}</a>`).join(''):'<span class="btn off">Download em breve</span>'})()}
<small style="margin-top:8px">Gratuito • Site com anúncios</small>
${shots||holders?`<div class="shots">${shots||holders}</div>`:''}
${m.descricao?`<h2>Sobre este mod</h2>${m.descricao.split(/\n+/).map(p=>`<p>${esc(p)}</p>`).join('')}`:''}
<p><a href="/instalar/"><u>Como instalar este mapa</u></a></p>
${m.novidades?`<h2>Novidades</h2><div class="box"><p>${esc(m.novidades)}</p></div>`:''}${ad}
${mods.length>1?'<h2>Mods semelhantes</h2>':''}<div class="sq">${mods.filter(x=>x!==m).sort((x,y)=>Math.abs(x.ano-m.ano)-Math.abs(y.ano-m.ano)).slice(0,6).map(x=>`<a href="${link(x)}">${square(x)}<span>${esc(x.nome)}</span></a>`).join('')}</div>
<h2>Segurança dos dados</h2><div class="cards"><div><b>Sem cadastro</b><small>Não é preciso criar conta</small></div><div><b>Anúncios</b><small>Parceiros como o Google podem usar cookies</small></div><div><b><a href="/privacidade/">Privacidade</a></b><small>Leia a política completa</small></div></div>${ad}`,(m.descricao||'').length>=300);
}
const text=(u,t,b)=>page(u,t+' | ARNØX',t+' do site de mods ARNØX.',`<h1>${t}</h1>${b}`);
text('/sobre/','Sobre','<p>A ARNØX (antiga TeO+) é uma página de mods para Proton Bus fundada em 2022.</p><h2>2022: Era Primordial</h2><p>Os primeiros lançamentos foram as versões 0.9 e 1 do Little SP.</p><h2>2023: Era Clássica</h2><p>Vieram o Little SP v2, o Rio do Pau v1 e a primeira versão de São João de Meriti.</p><h2>2024: Era de Nova Iguaçu</h2><p>Ano de Nova Iguaçu, Guaraguai e Estático CNR 3000.</p><h2>2025: Expansão Fluminense</h2><p>Lançamentos como São João de Meriti, Costa Verde, Caminhos do Rio, Transcarioca, Central do Brasil e Guaraguai v2.5, além da conversão do Area 7 Fic, da CQ Mods.</p><h2>2026: Era do Oeste</h2><p>West Rio v1, Caminhos do Rio v2, Transcarioca v2.5 e Caxias v1.</p>');
page('/instalar/','Como instalar mapas no Proton Bus | ARNØX','Passo a passo para instalar mapas no Proton Bus no celular e no PC.',`<h1>Como instalar mapas no Proton Bus</h1><p>Antes de começar, atualize o jogo e confira no botão de download qual fase ou versão você está baixando.</p><h2>No celular (Android)</h2><p>1. Baixe o arquivo do mapa. O instalador do jogo trabalha com arquivos .zip sem senha.</p><p>2. No gerenciador de arquivos, crie uma pasta fácil de achar, como "Mods Proton Bus", e mova o arquivo para ela.</p><p>3. Abra o Proton Bus, entre no instalador de mods, escolha essa pasta e toque em "Usar esta pasta".</p><p>4. Selecione o arquivo do mapa e toque em "Instalar".</p><h2>No computador</h2><p>1. Baixe e extraia o arquivo.</p><p>2. Abra a pasta de mods do jogo, que normalmente é "Proton Bus Mods", dentro de Documentos.</p><p>3. Copie o conteúdo do mapa para a pasta "maps", mantendo o arquivo .map.txt e a pasta do mapa lado a lado.</p><p>4. Abra o jogo e escolha o mapa.</p><h2>Se o mapa não aparecer</h2><p>Confira se a extração terminou, se não ficou uma pasta dentro de outra com o mesmo nome e se a sua versão do jogo é compatível com a fase baixada.</p>`,true);
write('404.html','<!doctype html><meta charset="utf-8"><title>Página não encontrada</title><body style="background:#121212;color:#fff;font-family:sans-serif;padding:32px"><h1>Página não encontrada</h1><a style="color:#fff" href="/">Voltar ao início</a>');
text('/contato/','Contato',`<p>Fale com a gente: <a href="mailto:${cfg.email}">${cfg.email}</a></p>`);
text('/privacidade/','Política de privacidade',`<p>Este site pode exibir anúncios do Google AdSense. Fornecedores terceiros, incluindo o Google, usam cookies para mostrar anúncios com base em visitas anteriores a este e a outros sites. Você pode desativar a publicidade personalizada em <a href="https://adssettings.google.com">adssettings.google.com</a>.</p><p>Não há cadastro neste site. O serviço de hospedagem pode registrar dados técnicos de acesso, como o endereço IP. Dúvidas: ${cfg.email}.</p>`);
text('/termos/','Termos de uso','<p>Os mods são oferecidos gratuitamente, para uso pessoal no Proton Bus. Não reposte os arquivos sem autorização. Créditos de terceiros pertencem aos seus autores. Para pedir a remoção de um conteúdo, use a página de contato.</p>');
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${cfg.url}${u}</loc></url>`).join('')}</urlset>`);
write('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${cfg.url}/sitemap.xml\n`);
if(cli)write('ads.txt',`google.com, ${cli.replace('ca-','')}, DIRECT, f08c47fec0942fa0\n`);
console.log(urls.length+' páginas geradas');
write('_headers',`/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000
`);

for(const m of mods)if(m.video&&!yt(m.video))console.log('Vídeo não reconhecido em '+m.nome+': '+m.video);
console.log('Mods escondidos (sem link ou oculto): '+(todos.filter(m=>!mods.includes(m)).map(m=>m.nome).join(', ')||'nenhum'));
