# Questões específicas por cargo (preparação)

Estrutura pronta para adicionar matérias específicas de cada cargo ao banco.
Hoje as trilhas por cargo no app treinam a **base comum**; as matérias abaixo
entram como novos `subject` nos módulos geradores, sem mudar a interface
(os chips de matéria e os treinos passam a incluí-los automaticamente ao
adicionar os subjects em `CARGOS` no `index.html` e nas cotas do gerador).

## Cargos e matérias específicas planejadas
- **Professor(a)**: Pedagogia, Didática, Legislação Educacional (LDB, BNCC noções)
- **Merendeira / Cozinha Escolar**: Nutrição e Segurança Alimentar, Higiene e Manipulação de Alimentos (PNAE noções)
- **Guarda Municipal**: Legislação de Trânsito (CTB noções), Segurança Pública e Direitos Humanos (Estatuto Geral das Guardas, Lei 13.022/2014)
- **Agente Administrativo**: Redação Oficial, Arquivologia, Atendimento ao Público
- **Agente de Saúde**: SUS e Saúde Coletiva, Epidemiologia Básica
- **Serviços Gerais / Zeladoria**: Segurança do Trabalho, Limpeza e Conservação

## Como adicionar
1. Criar `tools/banks/cargos/<cargo>.mjs` com a mesma interface dos outros
   módulos (`export default function build(h)` retornando questões via `h.q`).
2. Importar no `tools/generate-questions.mjs` e adicionar as cotas dos novos
   subjects (ajustando o total ou redistribuindo).
3. Adicionar os subjects específicos em `CARGOS` no `index.html`.
4. Rodar `node tools/generate-questions.mjs` e publicar os `questions-*.js`.

Regras de qualidade: questões autorais no estilo de concurso, sem copiar
provas oficiais nem atribuir a bancas reais; gabarito e explicação em todas;
enunciados únicos validados pelo gerador.
