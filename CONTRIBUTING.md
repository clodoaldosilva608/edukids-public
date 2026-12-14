# Como contribuir — EduKids

Obrigado pelo interesse. Este é um produto comercial de código visível
(source-available), não um projeto open source. Contribuições são bem-vindas
dentro das regras abaixo.

## Termo de contribuição (obrigatório)

Ao abrir um pull request ou enviar código, você declara que:

1. A contribuição é de sua autoria ou você tem direito de enviá-la;
2. Você autoriza Clodoaldo Silva, titular do projeto, a usar, modificar,
   sublicenciar, relicenciar e **vender** o código contribuído, em qualquer
   modelo de licença, sem obrigação de compensação;
3. Você mantém o crédito de autoria no histórico de commits.

Marque a caixa de aceite do termo no template do pull request. PR sem o
aceite não é mergeado.

## Ambiente

```sh
bun install
cp .env.example .env   # preencha com o seu projeto Supabase
bun run dev
```

Comandos reais do projeto: `bun run dev`, `bun run lint`, `bun run test`,
`bun run build`, `bun run preview`.

## Regras

- **Nunca** inclua dados de crianças, alunos, escolas ou responsáveis —
  reais ou de teste identificável — em commits, issues, PRs, seeds ou
  screenshots. Use apenas dados fictícios genéricos.
- Não inclua segredos, chaves, `.env` real ou credenciais de usuários de
  teste em commits, issues ou PRs.
- Nunca aponte desenvolvimento ou testes para o banco de produção.
- Descreva o que mudou e como testou no PR; a CI precisa passar.
- Bugs reproduzíveis: use o template de bug. Ideias: template de
  funcionalidade ou Discussions. Falha de segurança: veja SECURITY.md,
  nunca issue pública.

## O que tende a ser recusado

Mudanças que alterem preço/planos, identidade visual ou regras de negócio
sem discussão prévia em issue; código copiado de terceiros sem licença
compatível; dependências novas sem justificativa; qualquer coleta de dados
de crianças sem consentimento e discussão prévia.
