export function fillWithOptions(select, values) {
  for (let i = 0; i < values.length; i++) {
    const option = document.createElement('option');
    option.value = values[i];
    option.textContent = values[i];
    select.appendChild(option);
  }
}

export async function fetchTables() {
  const response = await fetch('/fetch-tables');
  const data = await response.json();
  console.log(data.tables)
  return data.tables;
}

export async function fetchTableAttributes(table, includeId = true) {
  const response = await fetch(`/fetch-table-attributes?table=${table}`);
  const data = await response.json();
  if (!includeId) {
    delete data.id;
  }
  console.log(data)
  return data;
} // или тут можно добавить исключение по случаю, в котором у таблицы якобы нет атрибутов (то есть в data пусто).

export async function fetchTableData(table) {
  const response = await fetch(`/fetch-table-data?table=${table}`);
  const data = await response.json();
  console.log(data.data);
  return data.data; // массив массивов, каждый массив - одна запись
}