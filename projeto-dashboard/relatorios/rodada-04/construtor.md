# Relatório do construtor — rodada 04

**Versão examinada:** sem novo commit; correção de acessibilidade solicitada pelo revisor. SHA-256 dos arquivos alterados:

| Arquivo | SHA-256 |
|---|---|
| `site/index.html` | `3480AFDFA7FF27E06133A71821BCE7D358F0DD4FBD937E05E201F2051449A63C` |
| `site/app.js` | `CDC15C9E4C2B61A4254D7D76B38A0A1A9E2F4961F129B53CB7EE336C1E8D5B11` |

## Correção

Os containers dos gráficos agora usam `role="list"` e são rotulados pelos títulos visíveis por meio de `aria-labelledby`. Cada barra gerada usa `role="listitem"`, com o nome da categoria/cidade e o valor numérico como texto acessível; o elemento gráfico da barra fica oculto a tecnologias assistivas. O estado sem resultados também é exposto como item da lista. Isso substitui o antigo `role="img"`, que escondia os detalhes das barras.

## Testes e pendências

O construtor não executou testes nesta rodada. Tester e revisor devem reinspecionar a estrutura acessível e repetir as verificações afetadas. A validação com navegador real permanece pendente conforme rodada anterior.

**Status do construtor: APROVADO para reinspeção.**
