# Perfil da base para o painel

**Fonte:** `papelaria_limpa.csv`, cópia já tratada da base original. **Granularidade:** uma linha por transação, chave `id_venda`. Perfil refeito com pandas para a entrega do site.

## Visão geral

| Medida | Resultado |
|---|---:|
| Linhas / colunas | 180 / 9 |
| IDs distintos / duplicatas exatas restantes | 180 / 0 |
| Período | 2026-01-01 a 2026-03-31 |
| Datas distintas | 90 |
| Unidades vendidas | 548 |
| Valor total vendido | 20.059,00 |
| Média por transação | 111,44 |

## Colunas e completude

| Campo | Papel | Valores distintos | Vazios | Observações |
|---|---|---:|---:|---|
| `id_venda` | Identificador | 180 | 0 | Chave única na cópia limpa |
| `data` | Data | 90 | 0 | Formato ISO; intervalo de três meses |
| `cidade` | Dimensão | 3 | 0 | Campinas (70), Santos (60), Sorocaba (50) |
| `categoria` | Dimensão | 3 | 0 | Acessórios (65), Papelaria (61), Livros (54) |
| `produto` | Dimensão | 6 | 0 | Nome do produto vendido |
| `quantidade` | Métrica inteira | 5 | 0 | Valores de 1 a 5; total 548 |
| `preco_unitario` | Métrica decimal | 6 | 0 | Valores positivos |
| `forma_pagamento` | Dimensão | 4 | 0 | Inclui “Não informado” nos quatro casos anteriormente vazios |
| `valor_venda` | Métrica decimal | 29 | 0 | Corresponde a quantidade × preço unitário |

## Tratamento conhecido e escolhas do painel

A limpeza anterior manteve uma cópia de cada registro idêntico e removeu duas repetições exatas (`V0010`, `V0020`); aparou espaços em nomes de cidade, padronizou a grafia da categoria Acessórios e substituiu quatro pagamentos vazios por `Não informado`. A fonte original foi preservada. O script do painel lê o CSV limpo, valida a chave e as métricas e serializa as linhas em JSON; não repete nem amplia a limpeza.

Os filtros de cidade e categoria têm baixa cardinalidade e oferecem recortes claros. Os gráficos de barras comparam o valor vendido por categoria e cidade; barras partem de zero, ordenam valores do maior para o menor e são recalculadas no recorte selecionado. A tabela lista as transações individuais.

**Limitação:** não há moeda indicada. `valor_venda` e indicadores são apresentados como valores numéricos, não como reais, faturamento contábil ou lucro. As vendas cobrem somente o período disponível e não sustentam inferências sobre causas ou sazonalidade anual.
