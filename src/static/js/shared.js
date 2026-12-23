const sqlMsgTranslations = {
  'The given place is occupied. Please, choose a different, free one.': 'Данное место занято. Пожалуйста, выберите другое, свободное место.'
}

export function fillWithOptions(select, values) {
  for (let i = 0; i < values.length; i++) {
    const option = document.createElement('option');
    option.value = values[i];
    option.textContent = values[i];
    select.appendChild(option);
  }
}

export function createNotification(result, div) {
  document.querySelector('#spn-notification')?.remove();

  const spn = document.createElement('span');
  spn.id = 'spn-notification';
  spn.classList.add('notification');

  if (result.success) {
    spn.classList.add('success');
    spn.textContent = `Успех!`;
  } else {
    spn.classList.add('error');
    spn.textContent = `Ошибка! ${sqlMsgTranslations[result.msg] ?? result.msg}`;
  }
  div.appendChild(spn);
}

export function createView(attrNames, rows, div) {
  div.replaceChildren();

  const table = document.createElement('table');
  table.id = 'tbl-view';
  table.classList.add('view');

  const thead = document.createElement('thead');
  thead.id = 'thd-view';
  thead.classList.add('view');

  const theadTr = document.createElement('tr');
  theadTr.id = 'thd-tr-view';
  theadTr.classList.add('view');

  for (let i = 0; i < attrNames.length; i++) {
    const th = document.createElement('th');
    th.id = `thd-tr-th-${i}-view`;
    th.classList.add('view');
    th.textContent = attrNames[i];
    theadTr.appendChild(th);
  }
  thead.appendChild(theadTr);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  tbody.id = 'tbd-view';
  tbody.classList.add('view');

  for (let i = 0; i < rows.length; i++) {
    const tbodyTr = document.createElement('tr');
    tbodyTr.id = 'tbd-tr-view';
    tbodyTr.classList.add('view');
    for (let j = 0; j < rows[i].length; j++) {
      const td = document.createElement('td');
      td.id = `tbd-tr-${i}-td-${j}-view`;
      td.classList.add('view');
      td.textContent = rows[i][j];
      tbodyTr.appendChild(td);
    }
    tbody.appendChild(tbodyTr);
  }
  table.appendChild(tbody);
  div.appendChild(table);
}

export async function fetchTables(toExclude = []) {
  const response = await fetch('/fetch-tables');
  const data = await response.json();
  for (let i = 0; i < toExclude.length; i++) {
    const x = data.tables.indexOf(toExclude[i]);
    if (x !== -1) {
      data.tables.splice(x, 1);
    }
  }
  return data.tables;
}

export async function fetchTableAttributes(table, includeId = true, onlyNames = false) {
  const response = await fetch(`/fetch-table-attributes?table=${table}`);
  let data = await response.json();

  if (!includeId) {
    delete data.id;
  }

  if (onlyNames) {
    data = Object.keys(data);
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