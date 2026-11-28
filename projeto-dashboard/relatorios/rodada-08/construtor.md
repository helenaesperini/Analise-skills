# Relatório do construtor — rodada 08

**Versão examinada:** sem novo commit; refinamento das instruções Edge/CDP conforme execução do tester. SHA-256 do arquivo alterado:

| Arquivo | SHA-256 |
|---|---|
| `README.md` | `91F6DB859F1D3B0495E77E00BE43489AC7CFD67F409B67BAFD120CD3B6590A08` |

## Alteração

O comando do Edge agora usa o caminho x86 do binário observado no ambiente de teste, perfil temporário em `$env:TEMP\papelaria-edge-cdp` e `--remote-allow-origins=*` para a conexão CDP. O tester disse que esta mudança documental não requer novo teste do produto.

## Testes e pendências

O harness Edge/CDP passou após a correção CSS, conforme relato do tester. Não executei testes nesta rodada.

**Status do construtor: APROVADO para revisão final.**
