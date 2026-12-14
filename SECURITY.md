# Segurança — EduKids

Este é um app infantil: falhas que exponham dados de crianças, alunos,
escolas ou responsáveis são tratadas com prioridade máxima.

## Reportar vulnerabilidade

Não abra issue pública. Reporte em privado pelo site do portfólio,
https://clodoaldo.vercel.app, com descrição, impacto e passos de
reprodução usando apenas dados fictícios. Não acesse, baixe nem compartilhe
dados reais de usuários para demonstrar a falha.

## Escopo

Código deste repositório, políticas de acesso (RLS) nas migrations e Edge
Functions em `supabase/functions/`.

## Boas práticas do projeto

- Segredos só em variáveis de ambiente/secrets, nunca no código;
- `.env` real fora do repositório (`.gitignore` reforçado);
- Service role apenas nas Edge Functions, nunca no frontend;
- Seeds e fixtures somente com dados fictícios.
