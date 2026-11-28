# Relatório do tester — rodada 02

**Versão examinada:** após correções do construtor nas rodadas 04–06, sem commit registrado. Os arquivos relevantes são identificados por SHA-256:

| Arquivo | SHA-256 |
|---|---|
| `preparar_dados.py` | `830EB553D092D6C6AD114EC1AA52E9AF9662D6A2ACEF43337FDC281C25495277` |
| `README.md` | `91F6DB859F1D3B0495E77E00BE43489AC7CFD67F409B67BAFD120CD3B6590A08` |
| `ANALISE.md` | `042582089E51DA896224EB1D9851C3651BA3CEAAF2543C0B18E4BF9E393EBBFB` |
| `site/app.js` | `F59C99F484D4532CAD97CD9DA7A20B4E5C9B9EC447C8BF5F79295D0F05B23553` |
| `site/index.html` | `3480AFDFA7FF27E06133A71821BCE7D358F0DD4FBD937E05E201F2051449A63C` |
| `site/styles.css` | `553C3241B7194556BD8389EBD5F2DE165CFE72900A5F1F773F396515AD5CD760` |
| `site/dados/vendas.json` | `F35D41BCADD672C6C1BAB16F18337061E9A8350DE4326F9CD14BCFEE6C0B7B37` |
| `tests/test_dashboard.py` | `FCDC53D3E730E9184CD9D9960D434E9C39AB15A116C0EC12A40138ACD1752AE8` |
| `tests/interactions.js` | `F464727E5B0F710879D38283947FD5B87A536981547BA035E5F0AEF32611E2E8` |
| `tests/browser_cdp.js` | `B7F6D8BBDBC84B238191FF7325A5781109CFD371491143AF3AFF273A204E4111` |

## Testes e resultados

- `..\.venv\Scripts\python.exe -m unittest discover -s tests -v` — **7 testes passaram**: contrato e tipos CSV/JSON, valores ausentes, IDs, preservação do CSV limpo, agregações refeitas independentemente, preparo reproduzível, marcação responsiva/acessível e arquivos HTTP.
- `node tests\interactions.js` — **passou** para filtros isolados/combinados, indicadores, valores dos gráficos, tabela, estado vazio e limpar.
- `node --check site\app.js` e `node --check tests\browser_cdp.js` — **passaram**.
- Edge headless real por CDP: servidor local em `http://127.0.0.1:8765/`, Edge com DevTools em `9224` e `node tests\browser_cdp.js` — **passou**. Página, CSS, JavaScript e JSON retornaram HTTP 200; sem falhas em recursos locais, exceções JavaScript ou erros de console.

Comandos usados para repetir o teste de navegador (PowerShell, a partir de `projeto-dashboard/`):

```powershell
..\.venv\Scripts\python.exe -m http.server 8765 --directory site --bind 127.0.0.1
& 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' --headless --disable-gpu --no-first-run --remote-debugging-port=9224 --remote-allow-origins=* --user-data-dir="$env:TEMP\codex-paperaria-edge-test-2" --window-size=1440,1000 http://127.0.0.1:8765
node tests\browser_cdp.js
```
- A árvore de acessibilidade do Edge mostra duas listas nomeadas por seus títulos e seis itens com nome e valor, por exemplo `Acessórios: 10.517,00` e `Campinas: 8.578,00`. Nenhum item ficou sem nome.
- Em 1440×1000 e 375×812, o documento não teve rolagem horizontal: larguras observadas de 1425 e 360 px, respectivamente, incluindo a barra de rolagem do navegador. Os filtros mantiveram largura utilizável. A tabela permaneceu contida em área horizontal rolável no celular (330 px visíveis, 671 px de conteúdo).
- Os preenchimentos dos gráficos agora aparecem e variam com os valores. Proporções em desktop: categorias `1,00 / 0,707 / 0,200`; cidades `1,00 / 0,809 / 0,530`. Os mesmos agrupamentos foram medidos no viewport móvel.
- Teclado no navegador: seta para baixo selecionou Campinas e atualizou o recorte para 70 vendas; a combinação Campinas + Acessórios exibiu 25 vendas e 4.518,00 nos indicadores, 25 linhas na tabela e barras recalculadas. Shift+Tab levou ao botão Limpar; Enter/Space o acionou e o foco voltou ao filtro Cidade.
- O estado vazio foi exercitado adicionando temporariamente uma opção sintética ao filtro, pois a base tem registros nos nove pares cidade/categoria. O painel exibiu zeros e mensagem vazia sem `NaN` ou divisão por zero.
- Capturas revisadas visualmente: `evidencias/desktop.png`, `evidencias/mobile.png` e `evidencias/mobile-charts.png`.

## Correções observadas durante a rodada

1. Na primeira inspeção real de acessibilidade, os itens `role=listitem` apareciam sem nome na árvore AX. O construtor adicionou `aria-label` com dimensão e valor; o Edge confirmou os seis nomes na rodada final.
2. As primeiras capturas mostravam trilhos cinza sem barras preenchidas. O construtor tornou `.bar-fill` um bloco; a medição de larguras e as novas capturas em desktop e celular confirmaram preenchimento proporcional.

O primeiro lançamento do Edge dentro do sandbox foi encerrado com `CreateFile: Acesso negado (0x5)` e `FATAL ... platform_channel ... Acesso negado`. Após executar o navegador com permissão escalada, o Edge headless iniciou e os testes de navegador passaram.

**Status: APROVADO** — suíte de dados, interações, acessibilidade estrutural, navegação por teclado e inspeção real em dois viewports passaram nesta versão.
