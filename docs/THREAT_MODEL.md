# Ameaças concretas e fronteiras

| Caminho             | Ataque                                   | Controle entregue                                              | Validação/limite                                                             |
| ------------------- | ---------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Snapshot/API        | usuário B troca id/org de A              | sessão, membership, contexto server, filtro de recurso e RLS   | testes de serviço, HTTP e SQL; Supabase SDK pendente                         |
| Vínculo de entrega  | creator de B em campanha A               | FK composta e validação server                                 | PostgreSQL embarcado executado                                               |
| Usuário member      | acessa campanha alheia ou billing        | campanha atribuída, consulta filtrada, assertRole/RPC          | SQL e regras testados                                                        |
| Cadastro/login      | força bruta ou exaustão scrypt           | senha mínima, hash com salt, limitador em memória              | exige proteção compartilhada antes de rede                                   |
| POST com cookie     | CSRF por site externo                    | Origin + Host exatos, SameSite                                 | HTTP sem Origin rejeitado                                                    |
| Briefing/comentário | XSS/injeção                              | texto React, schemas, queries parametrizadas                   | sem HTML/IA executáveis; CSP com nonce pendente                              |
| Webhook             | status falso, repetido, antigo           | HMAC SDK, estado canônico, processador idempotente             | unit test; endpoint fecha com 503                                            |
| Arquivo             | URL pública ou IDOR                      | bucket privado, associação entrega/campanha, upload desativado | policy SQL testada; Storage HTTP pendente                                    |
| Convite             | replay/escalada owner                    | nenhuma emissão; estrutura limitada a admin/member             | P1 exige token/hash/TTL/uso único                                            |
| Disco local         | leitura do JSON por outro processo local | pasta ignorada, credenciais só hashes                          | não oferece criptografia do arquivo nem isolamento entre usuários do Windows |

Ativos: sessões, contatos profissionais opcionais, briefings, relações comerciais, orçamento informativo, histórico e estado de assinatura. Fronteiras: navegador/handler, handler/Supabase, org A/B, plataforma/provedor externo e demo/produção.

Risco residual impede piloto: testes Auth/Storage reais, webhook durável, rate limiting distribuído, backup/restore de banco, alertas, contratos e auditoria dev pendente. Logs não devem conter body, senha, token, e-mail ou conteúdo de campanha. Operações de observabilidade externas estão desligadas.
