# Privacidade antes de dados reais

Inventário implementado: conta (nome/e-mail, senha em Supabase ou hash demo), organização/membros/papéis, nome profissional/handle/rede e e-mail opcional de criador, contato opcional da marca, briefing/link/prazo/comentário, autoria por UUID e assinatura sem cartão. Não pedir CPF, dados bancários, senha de rede social, métricas coletadas sem fonte, geolocalização ou dados sensíveis.

- [x] Dados de seed sintéticos, sem analytics/IA/e-mail ativos; flag demo explícita.
- [x] Segregação de organização, minimização de payloads e ausência de URLs públicas geradas.
- [x] Avisos públicos da demonstração descrevem persistência e links externos.
- [ ] Titular definir canal de privacidade e suporte, identificação da entidade responsável e registro das finalidades.
- [ ] Assessoria revisar controlador/operador em cada finalidade e respectivos contratos/DPA. Não presumir que a agência e a plataforma têm o mesmo papel.
- [ ] Definir base legal por finalidade, necessidade e transparência; não escolher consentimento universal.
- [ ] Aprovar prazo de retenção por tabela, expiração de convites, logs, backup e política de exclusão. Arquivamento não equivale a exclusão de dados pessoais.
- [ ] Implementar exportação por organização, requisição autenticada de titular, exclusão com preservação obrigatória quando cabível e verificação de identidade sem coleta excessiva.
- [ ] Revisar termos/privacidade finais, transferência internacional e contratos de Supabase, hospedagem, pagamentos e serviços opcionais.
- [ ] Definir como tratar links externos e conteúdo que contenha dados pessoais; compartilhar somente com equipe autorizada.
- [ ] Revisar comunicação de incidentes e requisitos vigentes com profissional responsável antes da operação.

Este documento é uma lista de implementação e pendências, não parecer jurídico. Nenhuma conformidade integral com LGPD foi declarada.
