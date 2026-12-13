# Tamanhos BR ⇄ EUA

Conversor de tamanhos entre Brasil e Estados Unidos — masculino, feminino e infantil. Feito em React, funciona offline e pode ser instalado na tela inicial do celular.

**App:** https://rlemonica-code.github.io/tamanhos-br-eua/

## Instalar no celular
- **iPhone (Safari):** Compartilhar → Adicionar à Tela de Início
- **Android (Chrome):** menu ⋮ → Instalar app

## O que converte
- **Masculino:** tênis, camisetas P/M/G, calça (com etiqueta italiana), camisa social, terno e blazer, cueca
- **Feminino:** tênis, roupas P/M/G, vestido/saia/calça (com etiquetas IT, FR e UK de grifes), sutiã (banda + bojo), calcinha
- **Infantil:** calçados e roupas

## Fontes
- Tênis (adulto e infantil) e P/M/G: Nike Brasil
- Sutiã: Cotton On Brasil · Calcinha: Victoria's Secret · Cueca: Hanes
- Terno: Hockerty · Grifes europeias e camisa: Wearview
- Numeração feminina, calça masculina e infantil: equivalência padrão de mercado

Código-fonte do React em `src/` (`app.jsx` + `data.js`). Para gerar o `index.html`: `node src/build.js` (precisa de `@babel/standalone`).
