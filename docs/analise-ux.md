# Análise do projeto Trilha (2026-12-15)

## O que já estava bom
- Identidade visual consistente, telas claras (início, simulados, desempenho, ranking, perfil).
- Fluxo de pagamento protegido: acesso só é liberado após confirmação no servidor (payment_check).
- Gabarito comentado ao final e histórico salvo na conta.

## Problemas encontrados e corrigidos nesta rodada
1. **Botão voltar do celular saía do app** — a navegação não usava o histórico do navegador.
   Agora cada tela entra no histórico, há botão "←" no topo e o voltar do Android navega entre telas (com confirmação ao sair de uma prova em andamento).
2. **Sem foto de perfil e ranking obrigatório** — perfil agora tem foto (comprimida no aparelho antes de salvar), nome de exibição editável e opção de aparecer ou não no ranking. Quem desliga some do ranking para todos, sem perder provas/pontos.
3. **Só simulados completos de 60 questões** — agora há treinos por área (Exatas, Humanas, Leis e Direito, Raciocínio) e por matéria específica, com 10, 20 ou 30 questões.
4. **Aviso errado na tela de login** ("modo de demonstração") removido: os dados ficam na conta.
5. **Ranking incluía quem nunca fez prova** — agora só entra quem concluiu ao menos um simulado e aceitou aparecer.
6. **Navegação no celular escondida no menu** — adicionada barra inferior fixa (Início, Simulados, Desempenho, Ranking, Perfil).
7. **Resultado sem diagnóstico** — adicionado desempenho por matéria, ordenado da pior para a melhor, para guiar a revisão.
8. **Prova sem noção de tempo** — cronômetro de tempo decorrido (sem limite) durante o simulado.
9. **Nomes/títulos sem escape de HTML** — corrigido para evitar quebra de layout/injeção via nome de exibição.

## Limitações conhecidas / próximos passos sugeridos
- **Banco de questões**: são 500 questões geradas a partir de poucos modelos que se repetem com variações. Para vender com confiança, o próximo grande passo é ampliar o banco com questões autorais variadas por matéria (e, quando houver questões oficiais, citar banca/ano/fonte).
- **Foto de perfil** fica salva comprimida junto ao perfil (simples e funciona). Se a base crescer muito, migrar para Supabase Storage.
- **Recuperação de senha** ainda não existe na tela de login — importante antes de divulgar.
- **Confirmação de pagamento** só se valida 100% na primeira venda real; acompanhar o primeiro comprador.
- Ideias futuras: meta diária/sequência de dias, revisão de erros (refazer só as que errou), simulado com tempo limite opcional, compartilhar resultado.
