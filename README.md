# Loja Fit 💪

Front-end de uma loja virtual de produtos fitness, com catálogo, carrinho e checkout integrado a pagamento.

🔗 **Demo:** https://site-loja-fit-da-i2ideias.vercel.app

## Funcionalidades

- Vitrine, listagem e detalhe de produtos
- Carrinho com alteração de quantidade e total
- Checkout com validação de campos e preenchimento de endereço pelo CEP (ViaCEP)
- Pagamento por sessão da Stripe, criada pela API
- Tema claro e escuro, com preferência salva
- Transições e animações
- Link "Pular para o conteúdo" para navegação por teclado
- Página de afiliados (interface pronta; o envio ainda não está ligado à API)

## Tecnologias

- React 19, TypeScript e Vite
- React Router
- Tailwind CSS 4
- Framer Motion e GSAP
- Lucide (ícones)
- Deploy na Vercel

## Arquitetura

SPA que consome uma API própria, em um repositório separado:

```
React (Vercel)  →  API REST (Cloudflare Worker)  →  Banco de dados (Supabase)
```

O estado global usa a Context API (carrinho, tema e autenticação) e as chamadas à API ficam em `src/data/api.ts`.

```
src/
├── assets/       imagens
├── components/   componentes reutilizáveis
├── context/      estado global
├── data/         acesso à API e dados
├── lib/          utilitários
├── pages/        telas
├── routes/       rotas
└── types/        tipos TypeScript
```

## Como rodar

Requer Node.js 20.19+ ou 22.12+.

```bash
git clone https://github.com/paulobrandao26/Site-lojaFit.git
cd Site-lojaFit
npm install
npm run dev
```

Por padrão, o projeto usa a API de produção. Para usar uma API local, crie o arquivo `.env.development.local`:

```
VITE_API_URL=http://localhost:8787
```

> Atenção: sem essa variável, os pedidos de teste vão para a API de produção.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos e build de produção |
| `npm run preview` | Visualiza o build |
| `npm run lint` | Análise do código |

## Próximos passos

- Salvar o carrinho entre recarregamentos
- Ligar o formulário de afiliados à API

## Autor

**Paulo Brandão** · [GitHub](https://github.com/paulobrandao26)
