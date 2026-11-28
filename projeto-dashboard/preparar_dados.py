"""Valida papelaria_limpa.csv e gera o JSON servido pelo dashboard."""

from __future__ import annotations

import json
from decimal import Decimal
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "papelaria_limpa.csv"
OUTPUT = Path(__file__).resolve().parent / "site" / "dados" / "vendas.json"
REQUIRED = {
    "id_venda", "data", "cidade", "categoria", "produto", "quantidade",
    "preco_unitario", "forma_pagamento", "valor_venda",
}


def main() -> None:
    df = pd.read_csv(SOURCE, encoding="utf-8-sig", dtype={"id_venda": "string"})
    missing = sorted(REQUIRED - set(df.columns))
    if missing:
        raise ValueError(f"Colunas obrigatórias ausentes: {', '.join(missing)}")
    if df.empty:
        raise ValueError("A base não contém vendas.")
    if df["id_venda"].isna().any() or df["id_venda"].duplicated().any():
        raise ValueError("id_venda deve estar preenchido e ser único na base limpa.")
    if df[list(REQUIRED)].isna().any().any():
        raise ValueError("Há valores ausentes em colunas necessárias ao dashboard.")

    df["data"] = pd.to_datetime(df["data"], format="%Y-%m-%d", errors="raise")
    for column in ("quantidade", "preco_unitario", "valor_venda"):
        df[column] = pd.to_numeric(df[column], errors="raise")
    if (df["quantidade"] <= 0).any() or (df["preco_unitario"] <= 0).any():
        raise ValueError("Quantidade e preço unitário devem ser positivos.")

    # Recalcula com Decimal para conferir o valor já preparado sem arredondamento binário.
    expected = [
        Decimal(str(q)) * Decimal(str(price))
        for q, price in zip(df["quantidade"], df["preco_unitario"])
    ]
    actual = [Decimal(str(value)).quantize(Decimal("0.01")) for value in df["valor_venda"]]
    expected = [value.quantize(Decimal("0.01")) for value in expected]
    if expected != actual:
        raise ValueError("valor_venda não corresponde a quantidade × preco_unitario.")

    records = []
    for row in df.to_dict(orient="records"):
        row["data"] = row["data"].strftime("%Y-%m-%d")
        row["quantidade"] = int(row["quantidade"])
        row["preco_unitario"] = float(row["preco_unitario"])
        row["valor_venda"] = float(row["valor_venda"])
        records.append(row)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        json.dumps(records, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Dados preparados: {len(records)} vendas em {OUTPUT}")


if __name__ == "__main__":
    main()
