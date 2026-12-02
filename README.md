# Zeloa

App mobile offline de autocuidado em **português do Brasil**, focado em pele, acne, cabelo, rotinas, produtos e tarefas pessoais. Sem contas, backend, analytics, pagamentos ou envio de dados.

## Stack

- React Native 0.88 + Expo SDK 58 + TypeScript estrito
- expo-router + Safe Area
- Zustand para estado de UI
- Nunito, Lucide, React Native SVG, Reanimated
- expo-sqlite + Drizzle ORM + drizzle-kit, Zod
- React Hook Form e expo-notifications serão adicionados nas fases correspondentes

## Fase 2

- banco SQLite local `zeloa.db`, sem contas ou servidor
- migrations versionadas em `src/db/migrations`
- schema Drizzle em `src/db/schema.ts`
- repositórios tipados em `src/db/repositories`
- seeds idempotentes em `src/content` e `src/db/seeds`
- FKs, índices, WAL e inicialização automática
- testes contra SQLite in-memory real

```bash
npm run db:generate
npm run db:check
```

## Fase 1

- cinco tabs: Hoje, Rotinas, Produtos, Progresso e Perfil
- tokens claro/escuro/sistema em `src/theme`
- design system em `src/components/ui`
- strings em `src/i18n/pt-BR.ts`
- testes, lint, formatação e typecheck

## Setup

```bash
npm install
npx expo start
```

Não há `reset-project`; esta é uma aplicação própria, não um template.

## Scripts

```bash
npm run lint
npm run typecheck
npm test
npm run format:check
npx expo-doctor
```

`npm test` inclui cobertura mínima de 80%. O app usa os arquivos locais; não precisa de conta Expo para executar offline em uma instalação já configurada.

## Aviso de saúde

O Zeloa organiza sua rotina e não substitui orientação de dermatologista. Em caso de acne intensa, dor, inflamação forte, cicatrizes ou reação a produtos, procure um profissional.
