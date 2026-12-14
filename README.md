![EduKids](https://clodoaldo.vercel.app/assets/apps/app-edukids.jpg)

# EduKids — Aprender brincando

Plataforma educacional infantil que conecta escolas, professores, pais e
alunos: jogos educativos para crianças de 4 a 10 anos e painéis de
acompanhamento para cada perfil. Versão freemium, com plano Pro pago.

**App no ar:** https://edukidss.lovable.app/
**Portfólio:** https://clodoaldo.vercel.app

> Código visível (source-available), proprietário — não é open source.
> Veja [LICENSE](LICENSE) e o termo de contribuição em
> [CONTRIBUTING.md](CONTRIBUTING.md).

## Funcionalidades

- 9 jogos educativos: ABC Divertido, Números Mágicos, Cores e Formas,
  Quebra-Cabeça, Jogo da Memória, Caça-Palavras, Jogo da Velha, Forca e
  Sequência Lógica
- Login separado por perfil: aluno, professor, escola, pais/responsáveis
  e administrador
- Painéis por perfil: dashboard da escola, do professor e dos pais,
  com relatório por aluno
- Vínculo responsável–aluno com fluxo de aprovação
- Mensagens e avisos entre escola e responsáveis
- Calendário escolar
- PWA instalável

## Stack

Vite + React 18 + TypeScript + Tailwind CSS + shadcn-ui, React Router,
TanStack Query, Framer Motion e Supabase (Auth, Postgres com RLS e Edge
Functions: autenticação de aluno, vínculo de responsável e notificação
de responsáveis). Testes com Vitest.

## Rodar localmente

Pré-requisitos: [Bun](https://bun.sh) e um projeto Supabase próprio.

```sh
bun install
cp .env.example .env   # preencha com o seu projeto Supabase
bun run dev
```

Comandos reais: `bun run dev`, `bun run lint`, `bun run test`,
`bun run build`, `bun run preview`.

Banco: as migrations em `supabase/migrations/` criam o schema; as Edge
Functions ficam em `supabase/functions/`. Nunca aponte um fork para o
banco de produção nem use dados reais de crianças em desenvolvimento —
use apenas dados fictícios.

## Variáveis de ambiente

Veja `.env.example` (só nomes e valores fictícios): URL e chave
publicável do Supabase no frontend; nas Edge Functions, URL, chave anon
e service role vêm dos secrets do Supabase, nunca do código.

## Contribuir

Bugs reproduzíveis e ideias: use as Issues e Discussions deste repo.
Nunca inclua dados de crianças, alunos, escolas ou responsáveis em
issues, PRs ou commits. Falha de segurança: veja [SECURITY.md](SECURITY.md).
Regras e termo de contribuição: [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença e propostas

Proprietário/source-available, © Clodoaldo Silva. Licenciamento,
parcerias com escolas e propostas comerciais pelo site do portfólio:
https://clodoaldo.vercel.app
