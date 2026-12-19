export async function fetchTables() {
  const response = await fetch('/fetch-tables');
  const data = await response.json();
  return data["tables"];
}

export async function fetchTableAttributes(table) {
  const response = await fetch(`/fetch-table-attributes?table=${table}`);
  const data = await response.json();
  return data;
} // или тут можно добавить исключение по случаю, в котором у таблицы якобы нет атрибутов (то есть в data пусто).
