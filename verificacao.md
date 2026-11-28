# Verificação da análise da papelaria

**Data da conferência:** 2026-11-28  
**Arquivos examinados:** `vendas_papelaria.csv`, `papelaria_limpa.csv`, `resumo.md` e `graficos.py`.  
**Execução:** `.venv/Scripts/python.exe`; somente arquivos locais.

## Resultado

**Avaliação: conferência numérica consistente, com uma correção de apresentação aplicada aos gráficos.** O total informado em `resumo.md` confere com o CSV original após remover as repetições exatas e com a cópia limpa. A soma por categoria também coincide com o total geral.

## Cálculos refeitos

Para o original, contei as linhas integralmente idênticas uma vez e recalculei cada valor como `quantidade × preco_unitario`, usando `Decimal`. Para a cópia limpa, somei `valor_venda` e, separadamente, refiz a mesma multiplicação em todas as linhas.

| Conferência | Resultado |
|---|---:|
| Linhas no original | 182 |
| Duplicatas exatas removidas na contagem | 2 (uma repetição de `V0010` e uma de `V0020`) |
| Vendas após deduplicação / linhas limpas / IDs distintos | 180 |
| Total recalculado no original deduplicado | 20.059,00 |
| Soma de `valor_venda` na cópia limpa | 20.059,00 |
| Soma refeita de `quantidade × preco_unitario` na cópia limpa | 20.059,00 |
| Unidades vendidas (`soma de quantidade`) | 548 |
| Linhas limpas cujo `valor_venda` diverge da multiplicação | 0 |

“Quantidade de vendas” aqui significa número de transações/linhas após deduplicação: **180**. A quantidade de itens vendidos é outra métrica: **548 unidades**.

## Soma por categoria

Agrupei `valor_venda` na cópia limpa por `categoria`:

| Categoria | Vendas | Total |
|---|---:|---:|
| Acessórios | 65 | 10.517,00 |
| Livros | 54 | 7.438,00 |
| Papelaria | 61 | 2.104,00 |
| **Soma das categorias** | **180** | **20.059,00** |

A soma das categorias coincide exatamente com o total geral. A ordem dos valores é Acessórios, Livros e Papelaria.

## Base e apresentação dos gráficos

`graficos.py` lê `papelaria_limpa.csv` e agrega `valor_venda` por categoria e por cidade. Essa é a base adequada para a análise após a deduplicação; não encontrei uso do arquivo original com as duas linhas repetidas. Reexecutei o script com o Python do ambiente virtual. Os totais por cidade impressos foram Campinas 8.578,00, Santos 6.937,50 e Sorocaba 4.543,50.

Corrigi a apresentação do código: antes, eixo, rótulos e saída rotulavam os valores como `R$`, embora nenhum arquivo especifique a moeda. Agora o formato mantém separadores decimais brasileiros sem presumir unidade monetária. Os gráficos foram regenerados como `categorias.png` e `cidades.png`. As barras começam em zero.

## Revisão do resumo e limites

- O resumo acerta ao informar 182 linhas originais, 180 linhas após limpeza e total de 20.059,00; todos foram conferidos. Também conferi o intervalo de datas indicado: 2026-01-01 a 2026-03-31, com 90 datas distintas no original e na cópia limpa.
- A unidade monetária não está especificada nos dados; portanto, o valor deve ser apresentado sem chamá-lo de reais.
- O resumo propõe análises futuras, mas não faz alegações sobre tendências, causas ou desempenho além do perfil e do tratamento descritos. A evidência conferida sustenta os totais acima; não permite inferir por que uma categoria vendeu mais.
- Esta verificação refaz contagens, datas, valores e agregações solicitados. Não é uma auditoria independente de cada decisão de limpeza ou de cada campo descritivo.
