# Relatório do revisor — rodada 02

**Versão examinada:** versão final após as correções de acessibilidade e visualização das rodadas 04–06, sem commit registrado.

| Arquivo | SHA-256 |
|---|---|
| `preparar_dados.py` | `830EB553D092D6C6AD114EC1AA52E9AF9662D6A2ACEF43337FDC281C25495277` |
| `README.md` | `91F6DB859F1D3B0495E77E00BE43489AC7CFD67F409B67BAFD120CD3B6590A08` |
| `ANALISE.md` | `042582089E51DA896224EB1D9851C3651BA3CEAAF2543C0B18E4BF9E393EBBFB` |
| `site/index.html` | `3480AFDFA7FF27E06133A71821BCE7D358F0DD4FBD937E05E201F2051449A63C` |
| `site/app.js` | `F59C99F484D4532CAD97CD9DA7A20B4E5C9B9EC447C8BF5F79295D0F05B23553` |
| `site/styles.css` | `553C3241B7194556BD8389EBD5F2DE165CFE72900A5F1F773F396515AD5CD760` |
| `tests/browser_cdp.js` | `B7F6D8BBDBC84B238191FF7325A5781109CFD371491143AF3AFF273A204E4111` |

## Revisão final

- A preparação valida o esquema, identificadores, valores ausentes, quantidades/preços positivos e a igualdade de `valor_venda` com quantidade × preço. A fonte limpa permanece preservada; JSON e CSV têm os mesmos 180 registros.
- As definições de linha/transação, valor vendido, ticket médio, limpeza anterior e ausência de unidade monetária estão documentadas. Indicadores e agrupamentos conferem com os totais independentes do tester.
- Os dois gráficos expõem listas nomeadas e itens com nomes acessíveis que incluem dimensão e valor. A árvore de acessibilidade do Edge confirmou os seis nomes. As barras visuais agora são blocos e aparecem preenchidas proporcionalmente; conferi a captura `evidencias/mobile-charts.png`.
- Os filtros mantêm indicadores, gráficos e tabela sincronizados. Os controles são nativos e utilizáveis por teclado; limpar filtros restaura o recorte e o foco. Estados vazio e de carregamento têm tratamento.
- Revisei as evidências reais do Edge em desktop e celular. O relatório do tester confirma dimensões 1440×1000 e 375×812, sem rolagem horizontal da página; a tabela mantém rolagem horizontal local no celular.
- README contém comandos de preparo, testes e servidor HTTP e identifica `site/` como pasta publicável. Os valores são formatados em pt-BR sem inferir moeda ou lucro.

## Testes e evidências

O relatório [tester.md](tester.md) registra sete testes Python, harness de interações e teste real no Edge headless via CDP aprovados. Foram exercitados carregamento HTTP, filtros isolados e combinados, botão Limpar, estado vazio, teclado, árvore AX, viewports desktop/móvel e ausência de erros de console, JavaScript ou recursos. O construtor não alterou produto após essa execução. O coordenador também informou repetição da suíte na versão final.

Capturas revisadas: `evidencias/desktop.png`, `evidencias/mobile.png` e `evidencias/mobile-charts.png`. Registro da verificação inicial, dos defeitos corrigidos e da validação final: `relatorios/rodada-01/revisor.md` e `relatorios/rodada-02/tester.md`.

**Status do revisor: APROVADO.** Não encontrei pendências nesta versão.
