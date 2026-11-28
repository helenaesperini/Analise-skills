# Relatório do construtor — rodada 02

**Versão examinada:** sem novo commit; correções solicitadas após os achados da primeira execução de testes. SHA-256 dos arquivos alterados:

| Arquivo | SHA-256 |
|---|---|
| `site/app.js` | `832B737E29A42769FC3982DF0A4AF74CD56EF58C7A64F452F692F931CD6CEA1B` |
| `ANALISE.md` | `042582089E51DA896224EB1D9851C3651BA3CEAAF2543C0B18E4BF9E393EBBFB` |
| `README.md` | `0450E9630B6B4E585E4FD5880A5D58C2BB231842E19BF9744C244A0C7FEFCF8D` |

## Correções feitas

- Corrigido o delimitador do template literal na construção da data em `site/app.js`, que impedia a análise sintática do JavaScript.
- Corrigido o perfil em `ANALISE.md`: `preco_unitario` tem 6 valores distintos e `valor_venda` tem 29.
- Ajustado o comando de testes do README para `unittest`, pois a suíte criada pelo tester usa a biblioteca padrão e `pytest` não está instalado no ambiente `.venv`.

## Comandos e estado

Não executei testes nesta rodada. O tester deve repetir os testes afetados na nova versão; a sintaxe corrigida, os números do perfil e o comando do README ainda precisam de confirmação pelo tester.

**Status do construtor: APROVADO para nova rodada de testes.**
