# Relatório do construtor — rodada 01

**Versão examinada:** sem commit específico; arquivos locais criados na rodada. O CSV de entrada foi preservado. SHA-256 dos artefatos de produto no momento da entrega:

| Arquivo | SHA-256 |
|---|---|
| `preparar_dados.py` | `830EB553D092D6C6AD114EC1AA52E9AF9662D6A2ACEF43337FDC281C25495277` |
| `site/index.html` | `9803E121BD8151AABEABCF4D54359E6600776466F46FB1F0446E57E916911BE6` |
| `site/styles.css` | `9D9BFD56F91C9B8E653672C7FB70C664EA4D9E60B9F699A3F1F63B9B55E6C303` |
| `site/app.js` | `A59B354B594AEA9144D6B7E087EFFFB7065B1E2C7EC84DCEA5EEBC9B5768167F` |
| `site/dados/vendas.json` | `F35D41BCADD672C6C1BAB16F18337061E9A8350DE4326F9CD14BCFEE6C0B7B37` |
| `README.md` | `CB6D4F125B5B518246AE16206A7ABEE99AD4E240FEF30A980F233A2B5B3E96A7` |
| `ANALISE.md` | `C785518AD2176BBBF08C8CFC7D1C338781747BF5A8428C6F7FE08F6192EDD8F9` |

## Entrega

O dashboard tem três indicadores (valor vendido, transações e ticket médio), gráficos de barras por categoria e cidade, tabela de vendas, filtros combináveis e ação para limpar filtros. Os filtros atualizam todos os componentes. A interface tem estados sem resultados e de falha de carregamento, rótulos claros, formatação pt-BR sem símbolo de moeda e estilos responsivos.

O script Python/pandas valida as colunas, unicidade e presença dos campos, positividade das medidas e cálculo de `valor_venda`; em seguida gera os dados JSON estáticos. O perfil, as regras de limpeza previamente aplicadas, a granularidade, a definição de transação e as limitações estão documentados em `ANALISE.md` e `README.md`.

## Comandos e evidências

- `..\.venv\Scripts\python.exe projeto-dashboard\preparar_dados.py` — executado com sucesso; gerou 180 registros em `site/dados/vendas.json`.
- Perfil da base refeito com pandas: 180 linhas, 9 colunas, 180 IDs distintos, nenhuma duplicata exata restante ou campo vazio, datas de 2026-01-01 a 2026-03-31, 548 unidades e soma de `valor_venda` igual a 20.059,00.
- Verificação independente já existente em `../verificacao.md` registra a concordância do total e dos agrupamentos e a ausência de divergências em `quantidade × preco_unitario`.
- Testes do dashboard e inspeção no navegador: **PENDENTES**, sob responsabilidade do tester; não executados pelo construtor.

## Pendências e status

Nenhum problema de implementação identificado nesta etapa. Os testes reproduzíveis, interação real no navegador, carregamento HTTP, acessibilidade e revisão independente seguem pendentes para as etapas do tester e revisor.

**Status do construtor: APROVADO para entrega à etapa de testes.**
