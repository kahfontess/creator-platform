# Resposta a incidente

Responsável inicial: titular do projeto; contato/escalação devem ser definidos antes de qualquer piloto.

1. Detectar: registrar horário UTC, versão do código, operação afetada, tenant por UUID e sintoma. Não copiar credenciais ou conteúdo para chat/log público.
2. Conter: suspender endpoint/integração afetado, desabilitar convites/uploads/webhook conforme caso, revogar membership/sessões e rotacionar segredo comprometido pelo gerenciador. Preservar acesso legítimo somente após checagem.
3. Preservar: guardar logs mínimos e snapshot em local restrito, com cadeia de acesso e prazo definido; não modificar única evidência nem executar reset.
4. Avaliar: determinar período, recursos, organizações atingidas, se houve leitura/alteração/exfiltração e que terceiros receberam dados. SQL e logs de auditoria ajudam, mas ausência de log não comprova ausência de acesso.
5. Corrigir: reproduzir com fixtures A/B, escrever teste de regressão, corrigir autorização/segredo/dependência, executar checks e restaurar em ambiente separado quando necessário.
6. Comunicar: titular e assessoria avaliam comunicação a clientes, ANPD e titulares conforme requisitos vigentes e evidência; este documento não inventa prazo legal.
7. Retomar: dupla revisão do fluxo afetado, rechecagem de acessos, confirmação de backups e autorização de operação. Registrar causa, impacto, correção e ações com responsáveis.

Para a demo local, não introduzir dados reais para investigar o problema. Conservar o arquivo original e usar cópia sintética.
