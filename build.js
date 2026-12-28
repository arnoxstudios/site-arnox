const fs=require('fs'),path=require('path');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const mods=read('mods.json'),cfg=read('config.json'),out='dist';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slug=s=>s.normalize('NFD').replace(/[^\w ]/g,'').trim().replace(/ +/g,'-').toLowerCase();
const cli=cfg.adsenseCliente,urls=[];
const ad=cli&&cfg.adsenseBloco?`<div class="ad"><ins class="adsbygoogle" style="display:block;width:100%" data-ad-client="${cli}" data-ad-slot="${cfg.adsenseBloco}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script></div>`:'';
const temLink=m=>!!(m.download||(m.downloads||[]).some(d=>d.link));
// anúncio só em mod com download e texto próprio
const completo=m=>temLink(m)&&(m.descricao||'').trim().length>=100;
const write=(f,t)=>{const p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t)};
const fonte=m=>m.fonte?` style="font-family:'${esc(m.fonte)}',Figtree,sans-serif"`:'';
const fontes=[...new Set(mods.map(m=>m.fonte).filter(Boolean))].map(f=>`<link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(f)}&display=swap" rel="stylesheet">`).join('');
function page(url,title,desc,body,ads=false,index=true){
 if(index)urls.push(url);
 let n=1;
 const tab=(h,t)=>`<a href="${h}"${h===url?' class="on"':''}>${t}</a>`;
 write(url+'index.html',`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${cfg.url}${url}"><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&display=swap" rel="stylesheet"><link rel="stylesheet" href="/style.css">${fontes}${index?'':'<meta name="robots" content="noindex">'}${cli?`<meta name="google-adsense-account" content="${cli}">`:''}${cli&&ads?`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cli}" crossorigin="anonymous"></script>`:''}</head><body><header><nav><a class="brand" href="/"><img src="/img/logo.png" alt="ARNØX"></a><div class="links">${tab('/','Início')}${tab('/pesquisa/','Loja')}${tab('/sobre/','Sobre')}</div><a class="search" href="/pesquisa/">Buscar mods</a></nav></header><div class="page"><main>${body}</main></div><footer><a href="/sobre/">Sobre</a><a href="/contato/">Contato</a><a href="/privacidade/">Privacidade</a><a href="/termos/">Termos</a></footer><div class="tabs">${tab('/','Início')}${tab('/pesquisa/','Loja')}${tab('/sobre/','Sobre')}</div></body></html>`);
}
const art=(m,t='')=>`<div class="art" style="--l:${16+mods.indexOf(m)*11%24}%${m.imagem?`;background-image:url('/${esc(m.imagem)}')`:''}"><b${fonte(m)}>${esc(t)}</b></div>`;
const info=m=>esc(m.versoes||(temLink(m)?'Lançado em '+m.ano:'Em breve'));
const link=m=>`/mod/${slug(m.nome)}/`;
const item=m=>`<a class="item" data-n="${slug(m.nome)}" data-a="${m.ano}" data-s="${temLink(m)?'ok':'breve'}" href="${link(m)}">${art(m,m.imagem?'':m.nome[0])}<span class="info"><b${fonte(m)}>${esc(m.nome)}</b><small>${info(m)}${temLink(m)&&m.tamanho?' • '+esc(m.tamanho):''}</small></span><span class="pill${temLink(m)?'':' off'}">${temLink(m)?'Grátis':'Em breve'}</span></a>`;
const cols=(t,l,c='cols')=>l.length?`<section><h2>${t}</h2><div class="${c}">${l.map(item).join('')}</div></section>`:'';
const years=[...new Set(mods.filter(temLink).map(m=>m.ano).filter(Boolean))].sort((a,b)=>b-a);
const vistos={};
for(const m of mods){
 if(!m.nome)throw new Error('Há um mod sem nome no mods.json');
 const k=slug(m.nome);
 if(vistos[k])throw new Error('Mods com o mesmo endereço: '+vistos[k]+' e '+m.nome);
 vistos[k]=m.nome;
 for(const f of [m.imagem,m.icone,...(m.prints||[])].filter(Boolean))if(!fs.existsSync(f))console.log('Imagem não encontrada em '+m.nome+': '+f);
 for(const d of m.downloads||[])if(d.link&&!/^https:\/\//.test(d.link))console.log('Link sem https em '+m.nome+': '+d.link);
}
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out);
fs.cpSync('img',out+'/img',{recursive:true});fs.copyFileSync('style.css',out+'/style.css');
const disp=mods.filter(temLink),breve=mods.filter(m=>!temLink(m));
page('/','ARNØX | Mods para Proton Bus','Mapas e mods para Proton Bus criados pela ARNØX.',
 `<h1 class="sr">Mods para Proton Bus</h1><div class="row">${disp.slice(0,4).map(m=>`<a class="hero" href="${link(m)}">${art(m,m.imagem?'':m.nome)}<div class="cap"><span><b${fonte(m)}>${esc(m.nome)}</b><small>${esc(m.novidades||info(m))}</small></span><span class="pill">Ver</span></div></a>`).join('')}</div><div class="chips"><a href="/pesquisa/">Todos os mods</a>${years.map(y=>`<a href="/pesquisa/#${y}">${y}</a>`).join('')}<a href="/pesquisa/#breve">Em breve</a></div>`+years.map(y=>cols('Lançamentos de '+y,disp.filter(m=>m.ano===y))).join('')+cols('Em breve',breve,'cols soon'));
page('/pesquisa/','Loja de mods | ARNØX','Veja e busque os mods da ARNØX por nome ou ano.',
 `<h1>Loja</h1><div class="tools"><input id="q" type="search" placeholder="Buscar por nome ou ano" aria-label="Buscar mod"></div><div class="chips" id="fil"><button data-f="">Todos</button><button data-f="ok">Disponíveis</button><button data-f="breve">Em breve</button></div><div class="cols">${mods.map(item).join('')}</div><p id="nada" class="hide">Nenhum mod encontrado.</p><script>const q=document.getElementById('q'),bs=document.querySelectorAll('#fil button');let s='';function f(){const t=q.value.normalize('NFD').replace(/[^\\w ]/g,'').trim().replace(/ +/g,'-').toLowerCase();let n=0;document.querySelectorAll('.item').forEach(i=>{const v=(i.dataset.n.includes(t)||i.dataset.a===t)&&(!s||i.dataset.s===s);i.classList.toggle('hide',!v);if(v)n++});document.getElementById('nada').classList.toggle('hide',n>0);bs.forEach(b=>b.classList.toggle('on',b.dataset.f===s))}bs.forEach(b=>b.onclick=()=>{s=b.dataset.f;f()});q.oninput=f;const h=location.hash.slice(1);if(h==='breve')s=h;else q.value=h;f()</script>`);
const previa=process.env.PREVIA;
const yt=v=>{const t=String(v||'').trim(),r=t.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/);return r?r[1]:/^[\w-]{11}$/.test(t)?t:''};
const square=m=>`<div class="art" style="--l:${16+mods.indexOf(m)*11%24}%${m.icone?`;background-image:url('/${esc(m.icone)}')`:''}"><b>${m.icone?'':esc(m.nome[0])}</b></div>`;
for(const m of mods){
 const shots=(yt(m.video)?`<iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube.com/embed/${yt(m.video)}" title="Vídeo de ${esc(m.nome)}" allowfullscreen></iframe>`:'')+(m.prints||[]).map(p=>`<img src="/${esc(p)}" alt="Print de ${esc(m.nome)}" loading="lazy">`).join('');
 const holders=previa?'<div class="ph">Vídeo ou print 1</div><div class="ph">Print 2</div>':'';
 page(link(m),m.nome+' para Proton Bus | ARNØX',m.descricao||`Mod ${m.nome} para Proton Bus.`,
 `<div class="top"><a class="back" href="/" aria-label="Voltar">←</a>${art(m)}</div><div class="title"><b>ARNØX</b><h1${fonte(m)}>${esc(m.nome)}</h1></div>
<div class="meta">${square(m)}<div><b>${esc(m.versoes||'Única')}</b><small>Versões</small></div><div><b>${m.ano||'Em breve'}</b><small>Lançamento</small></div>${m.tamanho?`<div><b>${esc(m.tamanho)}</b><small>Tamanho</small></div>`:''}<div><b>Proton Bus</b><small>Jogo</small></div></div>
<div class="get"><h2>${temLink(m)?'Baixar':'Em breve'}</h2>${(()=>{const l=(m.downloads||[]).filter(d=>d.link);if(!l.length&&m.download)l.push({nome:'',link:m.download});return l.length?l.map(d=>`<a class="dl" href="${esc(d.link)}" rel="noopener"><span>${esc(d.nome||m.nome)}</span><span class="pill">Baixar</span></a>`).join(''):'<span class="btn off">Download ainda não disponível</span>'})()}
${temLink(m)?'<small>Gratuito • Arquivo hospedado em site externo</small>':''}<button class="share" onclick="const d={title:document.title,url:location.href};navigator.share?navigator.share(d).catch(()=>{}):navigator.clipboard.writeText(d.url).then(()=>this.textContent='Link copiado')">Compartilhar</button></div>
${shots||holders?`<div class="shots">${shots||holders}</div>`:''}
<h2>Sobre este mod</h2><p>${esc(m.descricao||(previa?'Aqui entra o texto sobre o mapa: trajeto, destaques e como instalar.':`Mod ${m.nome} para Proton Bus, criado pela ARNØX.`))}</p>
${m.novidades?`<h2>Novidades</h2><div class="box"><p>${esc(m.novidades)}</p></div>`:''}${completo(m)?ad:''}
<h2>Mods semelhantes</h2><div class="sq">${mods.filter(x=>x!==m).sort((x,y)=>Math.abs(x.ano-m.ano)-Math.abs(y.ano-m.ano)).slice(0,6).map(x=>`<a href="${link(x)}">${square(x)}<span>${esc(x.nome)}</span></a>`).join('')}</div>
<h2>Segurança dos dados</h2><div class="cards"><div><b>Sem cadastro</b><small>Não é preciso criar conta</small></div><div><b>Anúncios</b><small>Parceiros como o Google podem usar cookies</small></div><div><b><a href="/privacidade/">Privacidade</a></b><small>Leia a política completa</small></div></div>${completo(m)?ad:''}`,completo(m),temLink(m));
}
const text=(u,t,b)=>page(u,t+' | ARNØX',t+' do site de mods ARNØX.',`<h1>${t}</h1>${b}`);
text('/sobre/','Sobre','<p>A ARNØX é uma loja de mods gratuitos para Proton Bus. Começamos em 2022 como TeO+ e hoje seguimos com um novo nome.</p><h2>O que você encontra aqui</h2><p>Mapas criados pela ARNØX, muitos deles inspirados no Rio de Janeiro e na Baixada Fluminense, como Caxias, Transcarioca, West Rio e Central do Brasil.</p><h2>Como baixar</h2><p>Abra a <a href="/pesquisa/">Loja</a>, escolha o mod e toque em Baixar na versão desejada. O arquivo é hospedado em um site externo.</p><h2>É tudo grátis</h2><p>Não vendemos nada e não é preciso criar conta. O site pode exibir anúncios.</p><h2>O que vem por aí</h2><p>Os projetos ainda não lançados aparecem na Loja com o selo Em breve.</p><h2>Fale com a gente</h2><p>Dúvidas ou sugestões? Use a página de <a href="/contato/">Contato</a>.</p>');
text('/contato/','Contato',`<p>Fale com a gente: <a href="mailto:${cfg.email}">${cfg.email}</a></p>`);
text('/privacidade/','Política de privacidade',`<p>Este site pode exibir anúncios do Google AdSense. Fornecedores terceiros, incluindo o Google, usam cookies para mostrar anúncios com base em visitas anteriores a este e a outros sites. Você pode desativar a publicidade personalizada em <a href="https://adssettings.google.com">adssettings.google.com</a>.</p><p>Não há cadastro neste site. O serviço de hospedagem pode registrar dados técnicos de acesso, como o endereço IP. Dúvidas: ${cfg.email}.</p>`);
text('/termos/','Termos de uso','<p>Os mods são oferecidos gratuitamente, para uso pessoal no Proton Bus. Não reposte os arquivos sem autorização. Créditos de terceiros pertencem aos seus autores. Para pedir a remoção de um conteúdo, use a página de contato.</p>');
write('404.html','<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Página não encontrada | ARNØX</title><link rel="stylesheet" href="/style.css"><body><h1>Página não encontrada</h1><p><a href="/">Voltar ao início</a></p></body></html>');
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
