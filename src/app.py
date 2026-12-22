from flask import Flask, render_template, jsonify, request
import sqlite3 as sql

app = Flask(__name__)
DB = "database.db"
SQLTYPE_TO_CASTER = { "FLOAT": float, "INTEGER": int, "TEXT": str }
SQLTYPE_TO_HUMAN = {
    "FLOAT": "Число с плавающей точкой",
    "INTEGER": "Целочисленное значение",
    "TEXT": "Текстовое значение (строка)"
}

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
        query = "SELECT name, type FROM pragma_table_info(?) ORDER BY cid;"
        cur.execute(query, (table,))
        rows = cur.fetchall()

    # вот тут можно поднять исключение в случае, если в rows ничего нет (такое может быть, SQLite это пропускает, возвращая пустую таблицу, то есть ничего)

    for row in rows:
        ret[row[0]] = row[1]

    if dry:
        return ret
    return jsonify(ret)

@app.route("/fetch-table-data")
def fetch_table_data(dry = False):
    table = request.args.get("table")
    with sql.connect(DB) as con:
        cur = con.cursor()
        cur.execute(f"SELECT * FROM \'{table}\' ORDER BY id;")
        ret = { "data": cur.fetchall() }
    if dry:
        return ret
    return jsonify(ret)
    

@app.route("/add-row-page")
def add_row_page(dry = False):
    if dry:
        return "add-row.html"
    return render_template("add-row.html")

def add_row_page_add(table, values, cursor):
    result = { "success": True, "msg": "Успех!" }
    
    query = "SELECT name, type FROM pragma_table_info(?) WHERE cid > 0 ORDER BY cid;"
    cursor.execute(query, (table,))
    rows = cursor.fetchall()
    
    attrs = tuple([row[0] for row in rows])
    types = tuple([row[1] for row in rows])
    
    for i in range(len(values)):
        caster = SQLTYPE_TO_CASTER[types[i]]
        try:
            values[i] = caster(values[i])
        except (ValueError, TypeError) as e:
            result["success"] = False
            result["msg"] = f"Заданное значение атрибута \"{attrs[i]}\" не соответствует его типу \"{SQLTYPE_TO_HUMAN[types[i]]}\"."
            return result
        
    values = tuple(values)
    
    attrs_to_insert = str(attrs) if len(attrs) > 1 else f"({attrs[0]})"
    values_to_insert = str(values) if len(values) > 1 else f"({values[0]})"
    query = f"INSERT INTO {table} {attrs_to_insert} VALUES {values_to_insert};"
    try: 
        cursor.execute(query)
    except (sql.IntegrityError, sql.OperationalError) as e:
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

def check_if_exists(table, id, cursor):
    result = { "success": True, "msg": f"Запись с id = {id} существует!" }
    
    query = f"SELECT * FROM '{table}' WHERE id = ?;"
    try: 
        cursor.execute(query, (id,))
    except (sql.IntegrityError, sql.OperationalError) as e:
        result["success"] = False
        result["msg"] = str(e)
    else:
        rows = cursor.fetchall()
        if len(rows) == 0:
            result["success"] = False
            result["msg"] = f"Запись с id = {id} не была найдена!"
    return result

@app.route("/upd-row-page")
def upd_row_page(dry = False):
    if dry:
        return "upd-row.html"
    return render_template("upd-row.html")

def upd_row_page_upd(table, attribute, id, value, cursor):
    result = { "success": True, "msg": "Успех!" }
    
    query = "SELECT type FROM pragma_table_info(?) WHERE name = ? ORDER BY cid;"
    cursor.execute(query, (table, attribute,))
    
    sqltype = cursor.fetchall()[0][0]
    caster = SQLTYPE_TO_CASTER[sqltype]
    
    try:
        value = caster(value)
    except (ValueError, TypeError) as e:
        result["success"] = False
        result["msg"] = f"Заданное значение атрибута \"{attribute}\" не соответствует его типу \"{SQLTYPE_TO_HUMAN[sqltype]}\"."
        return result
    
    try:
        id = int(id)
    except (ValueError, TypeError) as e:
        result["success"] = False
        result["msg"] = f"Данный ID ({id}) не является целочисленным значением."
        return result
    
    check_result = check_if_exists(table, id, cursor)
    if not check_result["success"]:
        return check_result
    
    query = f"UPDATE '{table}' SET '{attribute}' = ? WHERE id = ?;"
    try:
        cursor.execute(query, (value, id,))
    except (sql.IntegrityError, sql.OperationalError) as e:
        result["success"] = False
        result["msg"] = str(e)
    else:
        cursor.connection.commit()
    return result
    

@app.route("/upd-row-page/upd", methods = ["POST"])
def upd_row_page_upd_wrapper(dry = False):
    req_dict = request.get_json()
    
    table = req_dict["table"]
    attribute = req_dict["attribute"]
    id = req_dict["id"]
    value = req_dict["value"]
    
    with sql.connect(DB) as con:
        cur = con.cursor()
        cur.execute("PRAGMA foreign_keys = ON;")
        result = upd_row_page_upd(table, attribute, id, value, cur)
        cur.close()
    if dry:
        return result
    return jsonify(result)

@app.route("/get-row-page")
def get_row_page(dry = False):
    if dry:
        return "get-row.html"
    return render_template("get-row.html")

def get_row_page_get(table, attribute, value, cursor):
    result = { "success": True, "msg": "Успех!", "rows": None }
    
    query = "SELECT type FROM pragma_table_info(?) WHERE name = ? ORDER BY cid;"
    cursor.execute(query, (table, attribute,))
    
    sqltype = cursor.fetchall()[0][0]
    caster = SQLTYPE_TO_CASTER[sqltype]
        
    try:
        value = caster(value)
    except (ValueError, TypeError) as e:
        result["success"] = False
        result["msg"] = f"Заданное значение атрибута \"{attribute}\" не соответствует его типу \"{SQLTYPE_TO_HUMAN[sqltype]}\"."
        return result
    
    query = f"SELECT * FROM {table} WHERE {attribute} = (?)"
    try:
        cursor.execute(query, (value,))
    except (sql.IntegrityError, sql.OperationalError) as e:
        result["success"] = False
        result["msg"] = str(e)
        return result
    
    rows = cursor.fetchall()
    
    if len(rows) == 0:
        result["success"] = False
        result["msg"] = "Ничего не было найдено!"
    else:
        result["rows"] = rows
        
    return result

@app.route("/get-row-page/get", methods = ["POST"])
def get_row_page_get_wrapper(dry = False):
    req_dict = request.get_json()
    
    table = req_dict["table"]
    attribute = req_dict["attribute"]
    value = req_dict["value"]
    
    with sql.connect(DB) as con:
        cur = con.cursor()
        cur.execute("PRAGMA foreign_keys = ON;")
        result = get_row_page_get(table, attribute, value, cur)
        cur.close()
    
    if dry:
        return result
    return jsonify(result)

@app.route("/del-row-page")
def del_row_page(dry = False):
    if dry:
        return "del-row.html"
    return render_template("del-row.html")

def del_row_page_del(table, id, cursor):
    result = { "success": True, "msg": "Успех!" }
    
    try:
        id = int(id)
    except (ValueError, TypeError) as e:
        result["success"] = False
        result["msg"] = f"Данный ID ({id}) не является целочисленным значением."
        return result
    
    check_result = check_if_exists(table, id, cursor)
    if not check_result["success"]:
        return check_result
        
    query = f"DELETE FROM '{table}' WHERE id = ?;"
    try:
        cursor.execute(query, (id,))
    except (sql.IntegrityError, sql.OperationalError) as e:
        result["success"] = False
        result["msg"] = str(e)
    else:
        cursor.connection.commit()
    return result

@app.route("/del-row-page/del", methods = ["POST"])
def del_row_page_del_wrapper(dry = False):
    req_dict = request.get_json()
    
    table = req_dict["table"]
    id = req_dict["id"]
    
    with sql.connect(DB) as con:
        cur = con.cursor()
        cur.execute("PRAGMA foreign_keys = ON;")
        result = del_row_page_del(table, id, cur)
        cur.close()
    
    if dry:
        return result
    return jsonify(result)

if __name__ == "__main__":
    app.json.sort_keys = False
    app.run(port = 5000)

