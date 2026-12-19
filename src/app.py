from flask import Flask, render_template, jsonify, request
import sqlite3 as sql

app = Flask(__name__)
DB = "database.db"

@app.route("/")
def index(dry = False):
    if dry:
        return "index.html"
    return render_template("index.html")

@app.route("/fetch-tables")
def fetch_tables(dry = False):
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
    if dry:
        return ret
    return jsonify(ret)

@app.route("/fetch-table-attributes")
def fetch_table_attributes(dry = False):
    ret = {}

    rows = None
    with sql.connect(DB) as con:
        cur = con.cursor()
        table = request.args.get("table")
        query = "SELECT name, type FROM pragma_table_info(?) WHERE cid > 0 ORDER BY cid;"
        print(f"fetch_table_attributes(): table: {table}")
        cur.execute(query, (table,))
        rows = cur.fetchall()

    # вот тут можно поднять исключение в случае, если в rows ничего нет (такое может быть, SQLite это пропускает, возвращая пустую таблицу, то есть ничего)

    for row in rows:
        ret[row[0]] = row[1]

    print(f"fetch_table_attributes(): ret: {ret}")
    if dry:
        return ret
    return jsonify(ret)

@app.route("/add-row-page")
def add_row_page(dry = False):
    if dry:
        return "add-row.html"
    return render_template("add-row.html")

def add_row_page_add(table, values, cursor):
    result = { "success": True, "msg": False }
    
    query = "SELECT name, type FROM pragma_table_info(?) WHERE cid > 0 ORDER BY cid;"
    cursor.execute(query, (table,))
    rows = cursor.fetchall()
    
    attrs = tuple([row[0] for row in rows])
    types = tuple([row[1] for row in rows])
    
    sqltype_to_caster = { "FLOAT": float, "INTEGER": int, "TEXT": str }
    for i in range(len(values)):
        values[i] = sqltype_to_caster[types[i]](values[i])
    values = tuple(values)
    
        
    query = f"INSERT INTO {table} {str(attrs)} VALUES {str(values)};"
    print(f"add_row_page_add: query: {query}")
    try: 
        cursor.execute(query)
    except (sql.IntegrityError, sql.OperationalError) as e:
        print(str(e))
        print(type(e))
        result["success"] = False
        result["msg"] = str(e)
        
    return result

@app.route("/add-row-page/add", methods = ["POST"])
def add_row_page_add_wrapper(dry = False):
    req_dict = request.get_json()
    table = req_dict["table"]
    values = req_dict["values"]
    with sql.connect(DB) as con:
        cur = con.cursor()
        cur.execute("PRAGMA foreign_keys = ON;")
        result = add_row_page_add(table, values, cur)
        cur.close()
    if dry:
        return result
    return jsonify(result)
        

if __name__ == "__main__":
    app.json.sort_keys = False
    app.run(port = 5000)

