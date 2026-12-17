export async function fetchTables() {
  const response = await fetch('/fetch-tables');
  const data = await response.json();
  return data["tables"];
}
