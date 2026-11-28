# Relatório do revisor — rodada 01

**Versão examinada:** arquivos de produto da rodada 03 do construtor e testes finais do tester; sem commit registrado. Hashes dos arquivos relevantes:

| Arquivo | SHA-256 |
|---|---|
| `preparar_dados.py` | `830EB553D092D6C6AD114EC1AA52E9AF9662D6A2ACEF43337FDC281C25495277` |
| `README.md` | `A423D3DC7DCC501940FD202EFF773248B78EEA1693116DC7333405B5B04D842C` |
| `ANALISE.md` | `042582089E51DA896224EB1D9851C3651BA3CEAAF2543C0B18E4BF9E393EBBFB` |
| `site/app.js` | `832B737E29A42769FC3982DF0A4AF74CD56EF58C7A64F452F692F931CD6CEA1B` |
| `site/index.html` | `9803E121BD8151AABEABCF4D54359E6600776466F46FB1F0446E57E916911BE6` |
| `site/styles.css` | `9D9BFD56F91C9B8E653672C7FB70C664EA4D9E60B9F699A3F1F63B9B55E6C303` |
| `site/dados/vendas.json` | `F35D41BCADD672C6C1BAB16F18337061E9A8350DE4326F9CD14BCFEE6C0B7B37` |
| `tests/test_dashboard.py` | `CE8D9DA92E95C2DD2049FEA9959053B06F921FD4B72C9A7672533A257C479FFD` |
| `tests/interactions.js` | `B6720376B1D714D00AA138A25D362D13EBB76B8793FC879037398FE1E415D68D` |

## Revisão

- O preparo lê a cópia limpa, valida campos, chave, medidas positivas e igualdade de `valor_venda` com quantidade × preço. Mantém os arquivos de origem fora da pasta de publicação.
- Definição de transação, cálculo de indicadores, unidade monetária não informada e regras de limpeza anterior estão descritos em `README.md` e `ANALISE.md`. Os totais e dimensões são consistentes com a conferência anterior e com as evidências do tester.
- O dashboard tem três indicadores, dois gráficos, filtros combináveis por cidade e categoria, tabela, estado vazio e botão de limpar. A lógica atualiza os componentes juntos; os testes reportam os casos previstos como aprovados.
- O README documenta comandos executáveis para preparo, testes e servidor HTTP e identifica `site/` como pasta publicável.

## Problema que requer correção

`site/index.html` atribui `role="img"` aos dois contêineres dos gráficos. Esse papel apresenta o gráfico como uma única imagem e oculta dos leitores de tela os elementos descendentes que contêm os rótulos e valores de cada barra. O `aria-label` anuncia apenas a dimensão do gráfico e não comunica os valores agregados. O construtor foi solicitado a expor esses dados numa estrutura acessível; a reinspeção ainda está pendente.

## Cobertura e limites

O relatório do tester registra sete testes Python, harness JavaScript de interações e carregamento dos arquivos por HTTP aprovados. A validação visual, teclado em navegador e layouts em tamanhos reais de tela ainda consta como **PENDENTE**; o DOM simulado não substitui esses testes. Os testes do tester demonstram que a seleção vazia depende de valor sintético porque a matriz atual contém todos os pares cidade/categoria.

Arquivos consultados: `README.md`, `ANALISE.md`, `preparar_dados.py`, `site/index.html`, `site/app.js`, `site/styles.css`, `tests/test_dashboard.py`, `tests/interactions.js` e `relatorios/rodada-01/tester.md`. Relatório de teste: [relatorios/rodada-01/tester.md](tester.md).

**Status do revisor: REPROVADO nesta versão** — corrigir a exposição acessível dos dados dos gráficos e concluir ou registrar como bloqueadas as verificações de navegador real antes de uma decisão conjunta.
