# Site ARNØX

## Publicar
1. Crie um repositório no GitHub e envie o CONTEÚDO desta pasta (incluindo a pasta img).
2. No Cloudflare Pages, conecte o repositório. Comando de build: `node build.js`. Pasta de saída: `dist`.
3. Compre o domínio e ligue em "Custom domains".
4. Em `config.json`, coloque seu domínio e e-mail.

## Adicionar ou editar um mod (mods.json)
Copie um bloco `{ ... }`, separe com vírgula e preencha. Os 4 primeiros aparecem no carrossel.
Para capa, envie a imagem (16:9) para `img/` e escreva `"imagem": "img/nome.jpg"`.

## AdSense
Antes de pedir a análise, preencha downloads e descrições (texto próprio) e revise Privacidade e Termos.
Depois do cadastro, ponha em `config.json`: `adsenseCliente` (ca-pub-...) e `adsenseBloco` (número do bloco de anúncio).
Com o cliente preenchido, o ads.txt é criado sozinho. Ative no AdSense a mensagem de consentimento para visitantes da Europa.

## Campos da página do mod (todos opcionais)
- `icone`: imagem quadrada, ex. "img/westrio-icone.jpg"
- `prints`: ["img/a.jpg","img/b.jpg"]
- `video`: só o código do YouTube (o que vem depois de v=)
- `tamanho`: ex. "150 MB"
- `novidades`: o que mudou na última versão
- `fonte`: nome exato de uma fonte do Google Fonts, ex. "Bebas Neue"
