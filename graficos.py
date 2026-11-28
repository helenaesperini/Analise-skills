from pathlib import Path

import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
import pandas as pd

ARQUIVO = Path('papelaria_limpa.csv')

# O venv usa os pacotes científicos já instalados nesta máquina.
dados = pd.read_csv(ARQUIVO, encoding='utf-8-sig')
necessarias = {'categoria', 'cidade', 'valor_venda'}
ausentes = necessarias.difference(dados.columns)
if ausentes:
    raise ValueError(f'Colunas ausentes no CSV: {sorted(ausentes)}')
dados['valor_venda'] = pd.to_numeric(dados['valor_venda'], errors='raise')


def formatar_valor(valor):
    """Formata um valor no padrão brasileiro, sem presumir a moeda."""
    return f'{valor:,.2f}'.replace(',', 'X').replace('.', ',').replace('X', '.')


def criar_grafico_barras(serie, titulo, eixo_x, arquivo, cor):
    serie = serie.sort_values(ascending=False)
    fig, ax = plt.subplots(figsize=(9, 5.5))
    barras = ax.bar(serie.index.astype(str), serie.values, color=cor, width=0.65)

    ax.set_title(titulo, fontsize=15, fontweight='bold', pad=14)
    ax.set_xlabel(eixo_x)
    ax.set_ylabel('Valor total vendido')
    ax.set_ylim(bottom=0, top=max(serie.values) * 1.18)
    ax.yaxis.set_major_formatter(mticker.FuncFormatter(lambda valor, _: formatar_valor(valor)))
    ax.grid(axis='y', linestyle='--', alpha=0.35)
    ax.set_axisbelow(True)
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)

    for barra, valor in zip(barras, serie.values):
        ax.annotate(
            formatar_valor(valor),
            (barra.get_x() + barra.get_width() / 2, barra.get_height()),
            xytext=(0, 5),
            textcoords='offset points',
            ha='center',
            va='bottom',
            fontsize=10,
        )

    fig.tight_layout()
    fig.savefig(arquivo, dpi=180, bbox_inches='tight')
    plt.close(fig)


por_categoria = dados.groupby('categoria')['valor_venda'].sum()
por_cidade = dados.groupby('cidade')['valor_venda'].sum()

criar_grafico_barras(
    por_categoria,
    'Valor total vendido por categoria',
    'Categoria',
    'categorias.png',
    '#4472C4',
)
criar_grafico_barras(
    por_cidade,
    'Valor total vendido por cidade',
    'Cidade',
    'cidades.png',
    '#55A868',
)

print('Totais por categoria:')
for nome, valor in por_categoria.sort_values(ascending=False).items():
    print(f'  {nome}: {formatar_valor(valor)}')
print('Totais por cidade:')
for nome, valor in por_cidade.sort_values(ascending=False).items():
    print(f'  {nome}: {formatar_valor(valor)}')
print('Gráficos salvos: categorias.png, cidades.png')
