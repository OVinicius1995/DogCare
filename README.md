# DogCare
Plataforma de hospedagem pet. Jira KAN-4; HU04 em desenvolvimento.
## Estrutura
- index.html e Assets/: site legado preservado.
- prototipo/: HU03 homologada, dados fictícios.
- app/: React, TypeScript, Vite, Tailwind, Supabase SDK.
- supabase/migrations/: migrações SQL versionadas, não aplicadas à produção.
## Executar localmente
Use Node.js 24 LTS (ambiente atual 26.14.0) e npm. Na pasta app:
```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
npm run preview
```
O app inicial não exige credenciais. Para histórias futuras, copiar .env.example para .env.local e preencher somente URL e chave publicável do Supabase de teste. Nunca usar service_role ou segredo no frontend. Não utilizar dados reais.
## Ambientes
Dev: local Vite. Teste: Vitest local e Supabase isolado, somente dados fictícios. Produção: Cloudflare Pages e Supabase dedicados, somente após PO autorizar. Docker não foi encontrado no PATH; os testes locais usam PGlite e o projeto remoto gratuito está provisionado.
## Release e rollback (planejado)
Executar CI e testes de segurança/QA; aprovar custos e backup antes de produção. Cloudflare Pages: raiz app, build npm run build, saída dist, Node 24. Não conectar publicação automática sem autorização. Em caso de falha, retornar ao último deploy aprovado; migrações de banco exigem estratégia forward-fix ou restauração testada, sem perda de reservas. PO autorizou branches de desenvolvimento, commits e pushes nessas branches; merge na main e deploy exigem autorização específica.
## Testes HU04 (05/12/2026)
- npm lint, Vitest (2 testes), TypeScript e Vite build: aprovados após incluir tipos Node no TS.
- PostgreSQL embarcado PGlite isolado em memória: migration executada; acesso anon/authenticated negado. Não substitui Supabase real.
- WebKit: tela inicial renderizou sem overflow horizontal em 320×568, 375×667, 390×844, 430×932, 768×1024, 1366×768 e 1920×1080.
- CI workflow criado; primeira execução no GitHub aprovada. Nenhum deploy.
- npm informou depreciação da versão ESLint 9 instalada; verificar compatibilidade de atualização em etapa posterior.
- Docker não encontrado no PATH; ambiente Supabase real de testes disponível. Usar dois projetos separados quando autorizados, sem faturamento.
## Ambiente Supabase de teste — São Paulo
Projeto dogcare (wqmxmximduuihihmuioc), organização DogCare, plano Free e região sa-east-1. Migração foundation aplicada remotamente (20261205190614); versão 1, RLS ativo, privilégios de anon/authenticated negados. Advisor INFO sem políticas na tabela interna: intencional. Projeto antigo Oregon excluído pelo PO; a listagem da organização confirma apenas o projeto de São Paulo. Configure app/.env.local com URL e chave publicável do projeto de teste; nunca versionar o arquivo. CI #1 passou na branch develop/hu04-fundacao.

## HU05 — Autenticação (em desenvolvimento)
Em app, npm run dev; acesso local por padrão em http://localhost:5173/. Configurar a URL e chave publicável do projeto de testes em .env.local. Cadastro e recuperação precisam da configuração de URL permitida no Auth. Para Google, configurar provedor OAuth no Supabase com credenciais mantidas exclusivamente no painel. Não compartilhar segredo em chat ou Git. O administrador é provisionado somente por operador autorizado, inserindo o UUID de uma conta confirmada em public.admin_memberships; não há autopromoção. Não criar administrador real no ambiente de teste. Testes locais: npm test (4 casos), npm run lint e npm run build. Não homologar entrega real de e-mail e OAuth até testar configuração.
