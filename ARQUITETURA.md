# DogCare — Decisão de arquitetura (KAN-119)
Data: 05/12/2026. PO aprovou a proposta Supabase/PostgreSQL, React, TypeScript, Vite, Tailwind, Cloudflare Pages; esclarecimento: Vite é ferramenta local de desenvolvimento e build, não servidor de produção. Não há autorização para gastos, commits, push ou deploy.

## Contexto e alternativas
Repositório OVinicius1995/DogCare, main, d39f0db: site estático legado (index.html e Assets); preservar até decisão de migração. Jira KAN-4 é a fonte oficial. Consulta retornou 68 itens (épico, 22 histórias e 45 subtarefas). HU02 prevê capacidade inicial de um tutor por período, com múltiplos pets do mesmo tutor.

| Critério | Supabase + Cloudflare Pages | Firebase | MongoDB Atlas + backend separado |
|---|---|---|---|
| Custo inicial | US$0, condicionado a cotas | Spark US$0 | Free US$0, backend/auth/hosting adicionais |
| Banco | PostgreSQL 500 MB | Firestore 1 GiB; 50 mil leituras/20 mil escritas por dia | NoSQL; limite do cluster gratuito a reconfirmar |
| Auth | 50 mil usuários ativos/mês | Google/e-mail; quotas variam | Solução separada |
| Storage | 1 GB; saída 5 GB | Storage e funções exigem avaliar Blaze/faturamento | Arquivos externos |
| Backend | Edge Functions 500 mil invocações/mês | Cloud Functions produção requer Blaze | API externa |
| Hosting | Pages 500 builds/mês; estáticos sem limite de requisições | Firebase Hosting com cotas | Hosting separado |
| Backup | Exportação independente no Free; Pro US$25/mês com backups diários | Backup/restauração requer faturamento | Backup Free opcional em prévia, até US$3/mês |
| Concorrência | Restrições SQL e transações | Transações e modelagem de ocupação | Transações e coordenação explícita |
| Cartão/cobrança | Manter Free, confirmar onboarding sem cobrança | Spark sem meio de pagamento; Blaze por consumo | Confirmar onboarding Free; não ativar backup pago |
| Manutenção | Menor número de serviços, SQL portável | NoSQL e regras específicas | Mais componentes |

## Estimativa ilustrativa, não previsão de demanda
100 tutores ativos/mês, 50 reservas/mês, 200 pets, foto de 300 KB por pet = 60 MB; 10 mil invocações/mês (2% da cota Edge), 300 e-mails/mês e pico inferior a 100/dia; validar uso real e crescimento, monitorar 70/90% das cotas. Google Calendar Standard sem cobrança dentro das cotas aplicáveis; revisar mudanças previstas em 2027. Meta US$0/mês, exceto domínio/remetente se necessário; Pro Supabase a partir de US$25/mês; Apple Developer US$99/ano, não contratado. Resend Free 3 mil e-mails/mês, 100/dia; domínio verificado a confirmar antes do cadastro público. Supabase SMTP padrão limitado a membros da equipe, 2 e-mails/hora; usar SMTP transacional simples, não desabilitar confirmação. PO solicitou instruir usuário a utilizar seu melhor e-mail.

## Decisão técnica
SPA mobile-first React/TypeScript/Vite/Tailwind, hospedagem Cloudflare Pages; Supabase Auth Google/e-mail, RLS por UID e papel; funções de backend autorizadas; PostgreSQL com transações, intervalo tstzrange e restrição de exclusão para ocupações ativas (reservas e bloqueios na mesma estrutura), idempotência, histórico e preço em centavos. Bordas dos intervalos e regras finais na HU02. Agenda Google sincronizada no iPhone via conta Google; Web Push PWA instalada e autorizada, central de avisos e e-mail complementar; outbox transacional com reprocessamento, deduplicação e logs sem PII. Calendário externo não é fonte de disponibilidade sem aprovação. Apple login condicionado à HU06.

## Segurança, continuidade e riscos
HTTPS, RLS e autorização server-side, validação de titularidade, papéis não editáveis pelo tutor, redirecionamento allowlist, segredos somente servidor, banco/arquivos privados, criptografia em trânsito e repouso do provedor; avaliar campos sensíveis e transferências/LGPD na HU18. Exportação lógica criptografada e restrita, periodicidade proposta diária, teste de restauração antes da produção. Free pode pausar após uma semana sem atividade; avaliar recuperação e disponibilidade antes do go-live. Falha de agenda não desfaz reserva; avisos persistidos e reprocessáveis. Testes Vitest/Cypress, concorrência real no banco e Safari iPhone 16e; dados fictícios. Sem testes executáveis nesta história de pesquisa; não criados serviços ou esquema.

## Fontes oficiais consultadas
- https://supabase.com/pricing
- https://supabase.com/docs/guides/functions/pricing
- https://supabase.com/docs/guides/auth/testing-auth-flows
- https://firebase.google.com/pricing
- https://firebase.google.com/docs/firestore/pricing
- https://firebase.google.com/docs/functions/get-started
- https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/
- https://www.mongodb.com/docs/atlas/backup/cloud-backup/free-cluster-backup/
- https://developers.cloudflare.com/pages/platform/limits/
- https://developers.cloudflare.com/pages/functions/pricing/
- https://developer.apple.com/programs/whats-included/
- https://developers.google.com/workspace/calendar/api/guides/quotas
- https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
- https://resend.com/pricing
