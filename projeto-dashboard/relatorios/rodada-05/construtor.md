# Relatório do construtor — rodada 05

**Versão examinada:** sem novo commit; correção baseada no achado da árvore de acessibilidade do Edge. SHA-256 dos arquivos alterados:

| Arquivo | SHA-256 |
|---|---|
| `site/app.js` | `F59C99F484D4532CAD97CD9DA7A20B4E5C9B9EC447C8BF5F79295D0F05B23553` |

## Correção

Cada linha de barra agora recebe `aria-label` com a dimensão e o valor formatado, por exemplo `Campinas: 8.578,00`. O valor é atribuído pela API `setAttribute`, e os rótulos visuais continuam escapados ao montar o conteúdo HTML. O item de lista do estado vazio também tem um rótulo acessível explícito.

## Testes e pendências

O construtor não rodou a suíte nem inspecionou o Edge nesta rodada. O tester deve verificar o nome dos itens na árvore AX e repetir os testes afetados; o revisor deve reinspecionar a correção.

**Status do construtor: APROVADO para nova inspeção.**
