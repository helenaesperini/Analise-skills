# Perfil e tratamento — vendas de papelaria

## Visão geral

- **Arquivo de origem:** `vendas_papelaria.csv` (mantido sem alterações)
- **Granularidade:** uma linha por venda; `id_venda` identifica a venda.
- **Antes do tratamento:** 182 linhas e 8 colunas. Havia 180 IDs distintos.
- **Depois do tratamento:** 180 linhas e 9 colunas em `papelaria_limpa.csv`.
- **Período:** 2026-01-01 a 2026-03-31; todas as datas seguem o formato ISO e foram válidas.
- **Soma de `valor_venda` após a limpeza:** 20.059,00 (a unidade monetária não está especificada no arquivo).

## Colunas e perfil

| Coluna | Tipo/papel | Observações no arquivo original |
|---|---|---|
| `id_venda` | Identificador | 180 valores distintos em 182 linhas; as duas repetições eram duplicatas exatas. |
| `data` | Temporal | 90 datas distintas, de 2026-01-01 a 2026-03-31; sem vazios ou datas inválidas. |
| `cidade` | Dimensão | Campinas, Santos e Sorocaba; 6 registros tinham espaços antes/depois do nome. |
| `categoria` | Dimensão | Livros, Papelaria e Acessórios; 3 registros usavam `acessórios` em minúsculas. |
| `produto` | Dimensão | 6 produtos; sem valores vazios. |
| `quantidade` | Métrica | Inteiros de 1 a 5; sem zeros, negativos ou vazios. |
| `preco_unitario` | Métrica | Valores de 3,50 a 95,00; sem zeros, negativos ou vazios. |
| `forma_pagamento` | Dimensão | Pix (68), Dinheiro (57), Cartão (53) e 4 valores vazios. |

Não havia outros campos vazios no arquivo. Os valores numéricos eram válidos e positivos.

## Problemas encontrados

1. **Duas linhas duplicadas:** `V0010` e `V0020` apareciam duas vezes cada, com linhas idênticas. Foram removidas somente essas repetições exatas; não restaram IDs repetidos.
2. **Espaços em cidade:** 6 valores tinham espaços no início ou no fim.
3. **Categoria inconsistente:** 3 valores estavam como `acessórios`, em minúsculas, em vez de `Acessórios`.
4. **Pagamento vazio:** 4 registros não informavam a forma de pagamento.

## Tratamento aplicado à cópia

- Removida uma cópia de cada linha completamente idêntica, preservando a primeira ocorrência.
- Removidos espaços no início e no fim de `cidade`.
- Padronizadas as categorias para `Livros`, `Papelaria` e `Acessórios` (incluindo a variação de caixa e acento encontrada).
- Preenchidos pagamentos vazios com `Não informado`.
- Criada a coluna `valor_venda` como `quantidade * preco_unitario`, usando aritmética decimal e duas casas decimais.
- Gravado o resultado em `papelaria_limpa.csv`; o arquivo de origem foi preservado.

## Sugestões para análises seguintes

- Comparar vendas e valor total por categoria, cidade e forma de pagamento.
- Acompanhar o valor de vendas por dia ou mês.
- Verificar quais produtos contribuem mais para quantidade e valor vendido.
