# Painel de vendas da papelaria

Dashboard estático de vendas entre janeiro e março de 2026. O arquivo de origem do painel é `../papelaria_limpa.csv`; o CSV original e os materiais da análise anterior permanecem na raiz, sem alterações.

## Preparar os dados

No PowerShell, na pasta do projeto:

```powershell
..\.venv\Scripts\python.exe preparar_dados.py
```

O script valida colunas, identificadores, valores e o cálculo `quantidade × preco_unitario`, e gera `site/dados/vendas.json`. Ele usa pandas. Para repetir o preparo com outra cópia de ambiente, instale pandas nesse ambiente.

## Executar os testes

```powershell
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
node tests/interactions.js
```

Teste opcional de integração no navegador (Node.js 22+ e Microsoft Edge): inicie o servidor do site na porta 8765:

```powershell
py -m http.server 8765 --directory site
```

Em outra janela do PowerShell, inicie o Edge com DevTools remoto na porta 9224 e abra o site:

```powershell
Start-Process 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' -ArgumentList @('--headless=new','--remote-debugging-port=9224','--remote-allow-origins=*',"--user-data-dir=$env:TEMP\papelaria-edge-cdp",'http://127.0.0.1:8765')
```

Na pasta do projeto, execute:

```powershell
node tests/browser_cdp.js
```

O harness usa essas portas como padrão e salva capturas em `relatorios/rodada-02/evidencias/`.

## Abrir localmente

Na raiz do workspace, inicie um servidor HTTP:

```powershell
py -m http.server 8000 --directory projeto-dashboard/site
```

Abra `http://localhost:8000` no navegador. O site lê seu JSON por HTTP; abrir o HTML diretamente como arquivo não carrega os dados. A pasta `site/` é a pasta publicável em hospedagem estática.

## Definições e limites

- Cada linha da base limpa representa uma transação identificada por `id_venda`. Quantidade de vendas é a contagem de transações depois de remover as duas repetições exatas na preparação anterior.
- Valor total vendido é a soma de `valor_venda`; ticket médio é esse total dividido pelo número de transações no recorte atual. Com nenhum resultado, o painel mostra zeros, sem dividir por zero.
- A limpeza anterior removeu somente as duas linhas inteiramente repetidas, aparou espaços em cidade, padronizou `Acessórios`, e substituiu pagamento vazio por `Não informado`. `valor_venda` foi calculado como quantidade × preço unitário, a duas casas decimais.
- A unidade monetária não está especificada na fonte. O painel mostra números com convenção decimal brasileira, sem presumir uma moeda e sem chamar o valor de lucro.
- O arquivo contém vendas de 2026-01-01 a 2026-03-31. Os filtros por cidade e categoria afetam simultaneamente os indicadores, os dois gráficos e a tabela.
