# Relatório final — dashboard de vendas da papelaria

**Status conjunto: APROVADO**  
**Versão:** arquivos finais identificados pelos hashes abaixo; sem commit registrado.

| Arquivo | SHA-256 |
|---|---|
| `README.md` | `91F6DB859F1D3B0495E77E00BE43489AC7CFD67F409B67BAFD120CD3B6590A08` |
| `site/index.html` | `3480AFDFA7FF27E06133A71821BCE7D358F0DD4FBD937E05E201F2051449A63C` |
| `site/app.js` | `F59C99F484D4532CAD97CD9DA7A20B4E5C9B9EC447C8BF5F79295D0F05B23553` |
| `site/styles.css` | `553C3241B7194556BD8389EBD5F2DE165CFE72900A5F1F773F396515AD5CD760` |
| `site/dados/vendas.json` | `F35D41BCADD672C6C1BAB16F18337061E9A8350DE4326F9CD14BCFEE6C0B7B37` |

## Entrega

O dashboard lê os 180 registros de `papelaria_limpa.csv` e apresenta valor total vendido, número de transações, ticket médio, gráficos de barras por categoria e cidade, tabela de vendas e filtros combináveis por cidade e categoria. Os filtros atualizam todos os componentes; há ação para limpar e estado sem resultados. O layout foi conferido em desktop e celular.

O preparo em Python/pandas valida o esquema e as métricas e gera `site/dados/vendas.json`. As definições, regras de limpeza anteriores e limitações estão descritas em `ANALISE.md` e `README.md`. A moeda não é especificada na fonte; os valores são mostrados sem símbolo monetário. `site/` é a pasta publicável em hospedagem estática.

## Verificações finais

- Sete testes `unittest` passaram, cobrindo dados, cálculos independentes, reprodutibilidade, HTML/CSS e HTTP.
- `node tests/interactions.js` passou para filtros isolados e combinados, resultados vazios e limpeza dos filtros.
- `node --check site/app.js` e `node --check tests/browser_cdp.js` passaram.
- O Edge headless via CDP carregou o site por HTTP sem falhas de recursos ou erros JavaScript/console. Foram conferidos teclado, árvore de acessibilidade e viewports de 1440×1000 e 375×812. As capturas estão em `rodada-02/evidencias/`.
- A suíte `unittest`, o harness de interações e as verificações de sintaxe foram repetidos pelo coordenador na versão final.

Tester e revisor aprovaram a mesma versão em `rodada-02/tester.md` e `rodada-02/revisor.md`. Não há pendências.

## Como abrir

Na raiz do workspace, execute:

```powershell
py -m http.server 8000 --directory projeto-dashboard/site
```

Depois abra `http://localhost:8000` no navegador. A publicação em hospedagem estática não faz parte desta etapa.
