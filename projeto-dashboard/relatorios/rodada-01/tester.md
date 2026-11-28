# Relatório do tester — rodada 01

**Versão examinada:** arquivos listados abaixo pelo SHA-256 (sem commit registrado). A execução final ocorreu após a correção do JavaScript pelo construtor.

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

## Verificações executadas

- `..\.venv\Scripts\python.exe -m unittest discover -s tests -v` — **7 testes passaram**. Conferidos contrato CSV/JSON, valores ausentes, unicidade de IDs, tipos e valores, preservação do CSV limpo, totais e agrupamentos recalculados com `Decimal`, exemplo conhecido, reprodutibilidade do preparo, referências HTML/CSS e carregamento dos recursos por HTTP.
- `node tests\interactions.js` — **passou** usando DOM simulado. Conferidos carregamento de opções, indicadores, valores agregados nos dois gráficos, linhas e resumo da tabela, filtros de cidade e categoria isolados e combinados, estado vazio, zeros sem `NaN`/divisão por zero e botão de limpar/foco.
- `node --check site/app.js` — **passou** na suíte. Na primeira execução, antes da correção do construtor, falhou por template literal mal fechado em `formatDate`; o construtor corrigiu o erro e a verificação passou na rodada final.
- O preparo foi executado novamente com `.venv/Scripts/python.exe preparar_dados.py` a partir de `projeto-dashboard/`. A saída manteve os 180 registros e o JSON permaneceu idêntico; o hash de `papelaria_limpa.csv` foi conferido antes e depois.
- Conferência independente: 180 transações, 548 unidades, valor total 20.059,00, ticket médio 111,44; Acessórios 65 / 10.517,00, Livros 54 / 7.438,00, Papelaria 61 / 2.104,00; Campinas 8.578,00, Santos 6.937,50, Sorocaba 4.543,50. Pagamentos: Pix 68, Dinheiro 56, Cartão 52, Não informado 4. O caso manual V0001 + V0002 soma 388,00 para duas vendas e ticket médio 194,00.

## Limitações e pendências

- **PENDENTE:** não havia executável de navegador disponível, nem Playwright ou Selenium no ambiente. Portanto, não foi possível confirmar a página em Chromium/Edge/Firefox, console real, interação por teclado no navegador ou aparência em tamanhos de tela. As verificações HTML/CSS são estáticas e as interações usam DOM simulado; elas não substituem a validação visual real.
- A base tem registros em todos os nove pares cidade/categoria. Para exercitar o estado sem resultados, o harness aplicou um valor de cidade sintético sem correspondência; isso verifica a rotina de resultado vazio, mas não representa uma opção selecionável hoje no painel.
- Próximo passo para encerrar: abrir `site/` em um navegador por HTTP e verificar filtros/teclado e layout em tela pequena e grande; se houver falha, encaminhar ao construtor e repetir a suíte após a correção.

**Status: BLOQUEADO** — os testes de dados, sintaxe, HTTP e interações simuladas passaram. A validação obrigatória em navegador permanece pendente por falta de ferramenta disponível.
