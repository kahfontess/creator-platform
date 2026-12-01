# Apresentação pública do MVP

Decisão de Carlos em 1 de dezembro de 2026: publicar uma apresentação do MVP e manter a aplicação completa local por enquanto.

## Conteúdo

- Contexto do projeto pessoal para operações de agências boutique.
- Capturas reais desktop/mobile da demonstração local de 18 nov. 2026, revisadas visualmente e contendo apenas dados sintéticos.
- Navegação por marcas/criadores, campanhas, entregas e painel, com abas acessíveis por teclado.
- Ampliação das capturas em diálogo, com fechamento por botão ou Escape e retorno de foco nativo.
- Arquitetura, verificações datadas e limites das integrações externas.

As imagens são evidências do MVP, não controles operacionais. Não há formulário de inscrição, autenticação online, coleta de dados, analytics ou envio de mensagens nesta apresentação.

## Reprodução e publicação

`npm run presentation:build` gera `dist/presentation` usando apenas Node e uma lista explícita de cinco arquivos: HTML, CSS, JS e duas capturas PNG. `.nojekyll` é gerado adicionalmente. Não importa Next.js, não acessa `.demo`, `.env`, banco ou credenciais e não exige instalação de dependências npm para publicar o material estático.

O workflow `.github/workflows/presentation.yml` constrói o artefato e publica no GitHub Pages. O repositório também mantém o workflow de qualidade da aplicação completa; ele é independente da apresentação.

Estado desta revisão: apresentação construída localmente; publicação e verificação visual do endereço público ainda em andamento. O link será registrado após confirmação do Pages.

## Aplicação completa

Os 42 testes e três E2E citados nas telas são da verificação registrada em 18 nov. 2026. Eles cobrem regras, interface, SQL embarcado e jornada local. Não comprovam os serviços Auth/Storage do Supabase nem cobrança externa. A aplicação completa mantém suas proteções de produção e instruções locais no README.
