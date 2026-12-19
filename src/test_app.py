import pytest, app, sqlite3 as sql

@pytest.fixture
def ram_db_cur():
    con = sql.connect(":memory:")
    cur = con.cursor()
    cur.execute("PRAGMA foreign_keys = ON;")
    with open("schema.txt", "r", encoding = "utf-8") as schemafile,\
        open("inserts.txt", "r", encoding = "utf-8") as insertsfile:
        cur.executescript(schemafile.read())
        cur.executescript(insertsfile.read())
    yield cur
    cur.close()
    con.close()

def test_add_row_page_add(ram_db_cur):
    assert app.add_row_page_add("gear", [20, 1.1, 23, "gold"], ram_db_cur)["success"] == True

@pytest.mark.parametrize("table, values", [
    ("gear", [5, 2.5, 20, "silver"]),
    ("gear", [9, 2.5, 20, "silver"]),
    ("washer", [2, 12.2, 12.2, "iron"]),
    ("washer", [10, 12.2, 12.2, "iron"]),
    ("nut", [1, 12.2, 12.2, '5']),
    ("nut", [5, 12.2, 12.2, '5'])
])
def test_add_row_page_add_err(table, values, ram_db_cur):
    assert app.add_row_page_add(table, values, ram_db_cur)["success"] == False
