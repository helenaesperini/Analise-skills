"""Testes independentes do preparo e dos arquivos do dashboard, sem dependências extras."""

from __future__ import annotations

import csv
import hashlib
import json
import os
import socket
import subprocess
import sys
import threading
import unittest
from collections import Counter, defaultdict
from decimal import Decimal
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen


PROJECT = Path(__file__).resolve().parents[1]
WORKSPACE = PROJECT.parent
SITE = PROJECT / "site"
SOURCE = WORKSPACE / "papelaria_limpa.csv"
JS = SITE / "app.js"
HTML = SITE / "index.html"
CSS = SITE / "styles.css"
DATA = SITE / "dados" / "vendas.json"


def load_csv():
    with SOURCE.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def load_json():
    return json.loads(DATA.read_text(encoding="utf-8"))


def value(row):
    return Decimal(row["quantidade"]) * Decimal(row["preco_unitario"])


class DashboardTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = load_csv()
        cls.records = load_json()
        cls.original_hash = hashlib.sha256(SOURCE.read_bytes()).hexdigest()

    def test_clean_csv_and_json_contract(self):
        required = {
            "id_venda", "data", "cidade", "categoria", "produto", "quantidade",
            "preco_unitario", "forma_pagamento", "valor_venda",
        }
        self.assertEqual(len(self.rows), 180)
        self.assertTrue(required.issubset(self.rows[0]))
        self.assertEqual(len({row["id_venda"] for row in self.rows}), 180)
        self.assertTrue(all(all(row[key] != "" for key in required) for row in self.rows))
        self.assertEqual(len(self.records), len(self.rows))
        self.assertEqual(set(self.records[0]), required)
        self.assertEqual(len({row["id_venda"] for row in self.records}), 180)
        for csv_row, record in zip(self.rows, self.records):
            self.assertEqual(record["id_venda"], csv_row["id_venda"])
            self.assertEqual(record["data"], csv_row["data"])
            self.assertIsInstance(record["quantidade"], int)
            self.assertIsInstance(record["preco_unitario"], (int, float))
            self.assertIsInstance(record["valor_venda"], (int, float))
            self.assertEqual(Decimal(str(record["valor_venda"])), value(csv_row))
        self.assertEqual(hashlib.sha256(SOURCE.read_bytes()).hexdigest(), self.original_hash)

    def test_independent_totals_groupings_and_known_example(self):
        total = sum((value(row) for row in self.rows), Decimal("0"))
        units = sum(int(row["quantidade"]) for row in self.rows)
        self.assertEqual(total, Decimal("20059"))
        self.assertEqual(units, 548)
        self.assertEqual(len(self.rows), 180)
        self.assertEqual(total / len(self.rows), Decimal("20059") / Decimal(180))

        grouped = defaultdict(lambda: [0, Decimal("0")])
        by_city = defaultdict(lambda: [0, Decimal("0")])
        payment = Counter()
        for row in self.rows:
            grouped[row["categoria"]][0] += 1
            grouped[row["categoria"]][1] += value(row)
            by_city[row["cidade"]][0] += 1
            by_city[row["cidade"]][1] += value(row)
            payment[row["forma_pagamento"]] += 1
        self.assertEqual(dict(grouped), {
            "Livros": [54, Decimal("7438")],
            "Acessórios": [65, Decimal("10517")],
            "Papelaria": [61, Decimal("2104")],
        })
        self.assertEqual({k: v[1] for k, v in by_city.items()}, {
            "Santos": Decimal("6937.50"),
            "Sorocaba": Decimal("4543.50"),
            "Campinas": Decimal("8578"),
        })
        self.assertEqual(payment, Counter({"Pix": 68, "Dinheiro": 56, "Cartão": 52, "Não informado": 4}))

        # Exemplo calculado à mão: V0001=4×42 e V0002=4×55.
        pair = [next(row for row in self.rows if row["id_venda"] == sale) for sale in ("V0001", "V0002")]
        self.assertEqual([value(row) for row in pair], [Decimal("168"), Decimal("220")])
        self.assertEqual(sum(map(value, pair)), Decimal("388"))
        self.assertEqual(sum(map(value, pair)) / 2, Decimal("194"))

    def test_preparation_is_reproducible(self):
        before = DATA.read_bytes()
        python = WORKSPACE / ".venv" / "Scripts" / "python.exe"
        result = subprocess.run(
            [str(python), "preparar_dados.py"], cwd=PROJECT,
            capture_output=True, text=True, encoding="utf-8", check=True,
        )
        self.assertIn("180 vendas", result.stdout)
        self.assertEqual(DATA.read_bytes(), before)
        self.assertEqual(hashlib.sha256(SOURCE.read_bytes()).hexdigest(), self.original_hash)

    def test_html_has_required_controls_and_responsive_rules(self):
        html = HTML.read_text(encoding="utf-8")
        css = CSS.read_text(encoding="utf-8")
        for text in (
            'lang="pt-BR"', 'name="viewport"', 'id="city-filter"',
            'id="category-filter"', 'id="clear-filters"', 'id="total-value"',
            'id="sale-count"', 'id="average-ticket"', 'id="category-chart"',
            'id="city-chart"', 'id="sales-body"', 'id="empty-state"',
            'aria-live="polite"', 'role="list"', 'aria-labelledby="category-chart-title"',
            'aria-labelledby="city-chart-title"',
        ):
            self.assertIn(text, html)
        self.assertIn("<label", html)
        self.assertIn("@media(max-width:760px)", css)
        self.assertIn("@media(max-width:420px)", css)
        self.assertIn("overflow-x:auto", css)
        self.assertTrue((SITE / "app.js").is_file())
        self.assertTrue((SITE / "styles.css").is_file())
        self.assertTrue(DATA.is_file())

    def test_javascript_syntax(self):
        result = subprocess.run(
            ["node", "--check", str(JS)], capture_output=True, text=True,
            encoding="utf-8",
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_http_serves_page_and_every_local_asset(self):
        class QuietHandler(SimpleHTTPRequestHandler):
            def __init__(self, *args, **kwargs):
                super().__init__(*args, directory=str(SITE), **kwargs)

            def log_message(self, *_args):
                pass

        server = ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            base = f"http://127.0.0.1:{server.server_port}"
            for path in ("/", "/index.html", "/styles.css", "/app.js", "/dados/vendas.json"):
                with urlopen(base + path, timeout=3) as response:
                    self.assertEqual(response.status, 200)
                    self.assertGreater(len(response.read()), 0)
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=3)

    def test_filter_case_matrix_is_represented_in_data(self):
        cities = sorted({row["cidade"] for row in self.rows})
        categories = sorted({row["categoria"] for row in self.rows})
        matrix = {(city, category): sum(
            1 for row in self.rows if row["cidade"] == city and row["categoria"] == category
        ) for city in cities for category in categories}
        self.assertEqual(len(cities), 3)
        self.assertEqual(len(categories), 3)
        self.assertEqual(sum(matrix.values()), len(self.rows))
        self.assertEqual(len(matrix), 9)
        self.assertTrue(all(count > 0 for count in matrix.values()))


if __name__ == "__main__":
    unittest.main(verbosity=2)
