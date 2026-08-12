# Clínica Dentária Dr. Nuno Alves Pereira

Website da clínica dentária na Rua Cândido dos Reis, 318 — Carcavelos.
Em actividade desde 2000.

## Stack

React + Vite · GSAP/ScrollTrigger · Lenis · SplitType · fontes auto-alojadas
(@fontsource). Sem dependências de terceiros em runtime, sem cookies, sem
scripts externos.

```bash
npm install
npm run dev      # http://localhost:5177
npm run build
npm run images   # reprocessa as fotografias a partir de Fotos/
```

## Imagens

`Fotos/` contém os originais. `npm run images` aplica recortes, gradação de
cor e exporta AVIF + WebP responsive para `public/media`, mais um manifesto
em `src/data/media.json`. Os ficheiros gerados **estão no repositório** de
propósito: o build da Netlify não corre o pipeline de imagem.

## ⚠ Confirmar antes do lançamento

Tudo o que segue está marcado com `CONFIRMAR` em `src/data/clinic.js` e no
JSON-LD de `index.html`:

| Item | Estado |
|---|---|
| **E-mail** | Publicado `clinicadentariadrnunoalvespereira@outlook.pt`. Existe também `clinica.nap@gmail.com`. Não foi validado qual é o oficial. |
| **Instagram** | Publicado `@clinicadrnunoalvespereira` (igual ao do Facebook). Existe também a referência `@cldentariadrnap`. |
| **Domínio** | O `canonical` e o `@id` do schema usam um domínio provisório. |
| **Valores** | Os preços são os publicados pela clínica. Confirmar o enquadramento (valor de consulta vs. tratamento). |

Sem `aggregateRating` no schema: existe **1** avaliação Google (4,0), e marcar
uma média sobre uma única avaliação é enganador. Nenhum testemunho foi
inventado.
