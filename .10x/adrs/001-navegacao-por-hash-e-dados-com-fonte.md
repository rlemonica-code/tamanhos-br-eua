# ADR-001: Telas por hash, app de arquivo único, dados só com fonte

**Status:** Accepted · **Date:** 2026-12-13 · **Feature:** estrutura-por-genero

## Context
App estático (GitHub Pages, PWA offline). Precisa de 3 níveis de tela e Voltar funcionando no celular, sem servidor.

## Decision
Roteamento por `location.hash` (#genero, #genero-peca) dentro de um único React compilado no build. Cada peça é um objeto de dados (sistemas, linhas, buscador por medida, texto de como medir). Só entram tabelas com fonte citada.

## Alternatives Considered
| Alternativa | Por que não |
|---|---|
| React Router | Dependência extra e precisa de config de 404 no Pages |
| Estado só em memória | Botão Voltar do celular sairia do app |

## Consequences
+ Voltar do sistema funciona; links diretos para cada peça. − Hash não pode carregar parâmetros (ok para este caso).
