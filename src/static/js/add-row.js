import { fetchTables } from './shared.js';

function fillWithOptions(slct, values) {
  for (let i = 0; i < values.length; i++) {
    const option = document.createElement('option');
    option.value = values[i];
    option.textContent = values[i];
    slct.appendChild(option);
  }
}

const slct = document.getElementById('slct-table');
const tables = await fetchTables()
console.log(tables)

fillWithOptions(slct, tables);
