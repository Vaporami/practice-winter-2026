from flask import Flask, render_template, jsonify, request
import sqlite3 as sql

app = Flask(__name__)
DB = "testing.db"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/fetch-tables")
def fetch_tables():
    ret = {"tables": []}

    rows = None
    with sql.connect(DB) as con:
        cur = con.cursor()
        query = "SELECT name FROM pragma_table_list WHERE type = 'table' AND name NOT GLOB 'sqlite_*';"
        cur.execute(query)
        rows = cur.fetchall()
        cur.close()

    for row in rows:
        ret["tables"].append(row[0])

    print(f"fetch_tables(): {ret}")
    return jsonify(ret)

@app.route("/fetch-table-attributes")
def fetch_table_attributes():
    ret = {}

    rows = None
    with sql.connect(DB) as con:
        cur = con.cursor()
        table = request.args.get("table")
        query = "SELECT name, type FROM pragma_table_info(?)";
        cur.execute(query, (table,))
        rows = cur.fetchall()

    for row in rows:
        ret[row[0]] = row[1]

    print(f"fetch_table_attributes(): {ret}")
    return jsonify(ret)

@app.route("/add-row-page")
def add_row_page():
    return render_template("add-row.html")

if __name__ == "__main__":
    app.run(port = 5000)

