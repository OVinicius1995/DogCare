# DogCare — Regras de negócio (KAN-120)

## Decisões homologadas pelo PO — 05/12/2026
- Capacidade: um tutor por período, sem limite de pets do mesmo tutor. Não hospedar tutores diferentes simultaneamente.
- Datas de entrada e saída selecionadas no portal; horários combinados pelo WhatsApp.
- Saída de um tutor e entrada de outro na mesma data são permitidas, com coordenação dos horários pelo WhatsApp.
- Cobrança por diária/pernoite, contando ambas as datas: 10 a 15/01 = 6 diárias; entrada e saída na mesma data = 1 diária.
- Confirmação automática quando houver disponibilidade.
- Antecedência: a partir do dia seguinte no calendário local (não 24 horas corridas).
- Tutor pode cancelar sua própria reserva antes do início efetivo da hospedagem, inclusive no dia da entrada.
- Tutor pode reagendar diretamente a reserva existente, sem perder o histórico.
- Pagamento Pix na entrada ou saída; confirmação manual pelo administrador. Se reserva paga for cancelada, administrador avalia e efetua eventual reembolso manual.
- Descontos por antecedência e segundo pet não cumulativos; prioridade para antecedência quando ambos aplicáveis. Valores, percentuais e vigência configuráveis pelo administrador.
- Cadastro do pet: castrado (sim/não).
- Fuso America/Sao_Paulo.
- Google Calendar espelha reservas e permite bloqueios externos; tratamento técnico e reconciliação na HU14. A reserva persistida no banco é autoritativa; falhas externas ficam pendentes para reprocessamento.
- Notificar administrador sobre criação, alterações, reagendamento, cancelamento, status, pagamento e alterações importantes em pet vinculado a reserva.
- Cadastro/login deve orientar uso do melhor e-mail para recuperação de senha e alertas (PO, HU01).

## Exemplos de aceite
| Cenário | Resultado |
|---|---|
| A reserva 10–15/01; B solicita 12–14/01 | Rejeitar conflito |
| A reserva 10–15/01; B solicita 15–17/01 | Permitir troca de tutor no dia 15, mediante coordenação de horários |
| A reserva 10–15/01 | Cobrar 6 diárias |
| Entrada e saída 10/01 | Cobrar 1 diária |
| A inclui vários pets próprios | Sem limite numérico, sujeito às regras operacionais |
| Dois descontos aplicáveis | Aplicar somente antecedência |
| Cancelamento antes da entrada efetiva | Manter histórico, liberar período, gerar evento de aviso/sincronização |
| Reagendamento para período ocupado | Rejeitar sem perder a reserva original |
| Reserva paga cancelada | Avaliação de reembolso manual; não presumir devolução |
| Bloqueio externo | Impedir novas reservas no período reconciliado; nunca apagar reserva existente |


## Ajustes finais homologados pelo PO
- Antecedência: data de entrada a partir de amanhã, no fuso America/Sao_Paulo.
- Administrador registra check-in e check-out; uma hospedagem de outro tutor não começa antes da saída efetiva da anterior.
- Reagendamento recalcula o preço para o novo período, mostra o valor e exige confirmação; preservar histórico e reserva original se falhar.
- Desconto de pet aplica-se exclusivamente ao segundo pet; quando o desconto por antecedência também for aplicável, somente o de antecedência é utilizado.
- Evento de bloqueio externo impede novas reservas após sincronização e alerta conflitos existentes, sem cancelamento automático.
- Web Push, central interna e e-mail complementar previstos na HU01; validação de entrega na HU14.

## Casos adicionais de aceite
- Reserva solicitada hoje para hoje: rejeitar; para amanhã: permitir se disponível.
- Após check-in, tutor não pode cancelar pelo portal.
- Reagendamento para período disponível apresenta preço recalculado; sem confirmação, reserva permanece inalterada.
- Três pets: desconto de segundo pet somente a um pet, se não houver desconto de antecedência.
- Evento externo conflitante com reserva existente: gerar alerta, preservar reserva.
- Detalhes de ordenação de pets, sincronização/reconciliação e concorrência serão refinados nas respectivas histórias sem alterar decisões homologadas.

Status: regras homologadas; implementação e testes funcionais nas histórias dependentes.
