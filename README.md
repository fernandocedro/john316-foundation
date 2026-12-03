# John 3:16 Foundation

Site institucional multipágina em Next.js 15, TypeScript e Tailwind CSS.

## Desenvolvimento
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Deploy Vercel
Importe este repositório na Vercel. Framework: Next.js; Root Directory: `./`; Build: `npm run build`.

## Variáveis
Configure as variáveis de `.env.example` no painel da Vercel. O site institucional pode ser visualizado sem credenciais; pagamentos e persistência só funcionam após configurar Stripe e Supabase.

## Rotas
/, /quem-somos, /quem-somos/historia, /quem-somos/fundadores, /quem-somos/proposito, /agenda, /conteudos, /onde-estamos, /participe, /contato, /projetos, /projetos/[slug], /contribua, /admin.

A área administrativa está em fase inicial e não deve ser considerada protegida para produção até implementar autenticação e autorização.

Paleta do manual: #635D24, #C48A3A, #7A4A21, #1C1C1C.
