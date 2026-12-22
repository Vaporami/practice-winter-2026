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
    r = app.add_row_page_add("gear", [20, 1.1, 23, "gold"], ram_db_cur)["success"]
    assert r == True

@pytest.mark.parametrize("table, values", [
    ("gear", ["5", "2.5", "20", "silver"]),
    ("gear", ["9", "2.5", "20", "silver"]),
    ("washer", ["2", "12.2", "12.2", "iron"]),
    ("washer", ["10", "12.2", "12.2", "iron"]),
    ("nut", ["1", "12.2", "12.2", "5"]),
    ("nut", ["5", "12.2", "12.2", "5"]),
    ("gear", ["5", "2.5", "20.25", "silver"]),
    ("washer", ["asdf", "12.2", "12.2", "iron"]),
    ("nut", ["asdf", "12.2", "12.2", "5"])
])
def test_add_row_page_add_err(table, values, ram_db_cur):
    r = app.add_row_page_add(table, values, ram_db_cur)["success"]
    assert r == False

@pytest.mark.parametrize("table, attribute, id, value", [
    ("gear", "place", "1", "151"),
    ("washer", "inner_dia", "2", "15.5"),
    ("nut", "pitch", "1", "5.543"),
    ("gear", "material", "2", "bronze")
])
def test_upd_row_page_upd(table, attribute, id, value, ram_db_cur):
    r = app.upd_row_page_upd(table, attribute, id, value, ram_db_cur)
    assert r["success"] == True
    
@pytest.mark.parametrize("table, attribute, id, value", [
    ("gear", "place", "1", "5"),
    ("gear", "place", "2", "9"),
    ("washer", "place", "1", "2"),
    ("washer", "place", "2", "10"),
    ("nut", "place", "1", "1"),
    ("nut", "place", "2", "5"),
    ("gear", "tooth_count", "1", "asdf"),
    ("washer", "place", "1", "asdf"),
    ("nut", "place", "2", "asdf")
])
def test_upd_row_page_upd_err(table,  attribute, id, value, ram_db_cur):
    r = app.upd_row_page_upd(table, attribute, id, value, ram_db_cur)
    assert r["success"] == False
    
@pytest.mark.parametrize("table, attribute, value", [
    ("gear", "id", "1"), 
    ("nut", "place", "9"),
    ("washer", "inner_dia", "13.23"),
    ("place", "is_occupied", "1")
])
def test_get_row_page_get(table, attribute, value, ram_db_cur):
    r = app.get_row_page_get(table, attribute, value, ram_db_cur)
    assert r["success"] == True
    
@pytest.mark.parametrize("table, attribute, value", [
    ("gear", "id", "3"), 
    ("nut", "place", "20"),
    ("washer", "inner_dia", "23.523"),
    ("place", "is_occupied", "3"),
    ("gear", "tooth_count", "asdf"),
    ("washer", "place", "asdf"),
    ("nut", "place", "asdf")
])
def test_get_row_page_get_err(table, attribute, value, ram_db_cur):
    r = app.get_row_page_get(table, attribute, value, ram_db_cur)
    assert r["success"] == False and r["rows"] is None
    
@pytest.mark.parametrize("table, id", [
    ("gear", "1"), ("gear", "2"),
    ("washer", "1"), ("washer", "2"),
    ("nut", "1"), ("nut", "2"),
])
def test_del_row_page_del(table, id, ram_db_cur):
    r = app.del_row_page_del(table, id, ram_db_cur)
    assert r["success"] == True
    
@pytest.mark.parametrize("table, id", [
    ("gear", "33"), ("gear", "asdf"),
    ("washer", "33"), ("washer", "asdf"),
    ("nut", "33"), ("nut", "asdf"),
])
def test_del_row_page_del_err(table, id, ram_db_cur):
    r = app.del_row_page_del(table, id, ram_db_cur)
    assert r["success"] == False