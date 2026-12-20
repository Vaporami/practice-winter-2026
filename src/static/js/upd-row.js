import { fillWithOptions, fetchTables, fetchTableAttributes, fetchTableData } from "./shared.js";

const slctTable = document.querySelector('#slct-table');
const slctAttribute = document.querySelector('#slct-attribute');
const btnUpdRow = document.querySelector('#btn-upd-row');
const txtbxRowId = document.querySelector('#txtbx-row-id');
const txtbxNewValue = document.querySelector('#txtbx-new-value');

fillWithOptions(slctTable, await fetchTables());
slctTable.addEventListener('change', (e) => onSlctTableChange(e.target));
btnUpdRow.addEventListener('click', (e) => onBtnUpdRowClick(e.target));

onSlctTableChange(slctTable);

function createView(attrNames, rows) {
  console.log(attrNames);
  console.log(rows);
  const divView = document.querySelector('#div-view');
  divView.replaceChildren();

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
  divView.appendChild(table);
}

async function onSlctTableChange(slct) {
  console.log('onSlctTableChange called!');
  const attrNames = Object.keys(await fetchTableAttributes(slct.value));
  const rows = await fetchTableData(slct.value);
  slctAttribute.replaceChildren();
  fillWithOptions(slctAttribute, attrNames.slice(1));
  createView(attrNames, rows);
}

async function onBtnUpdRowClick(btn) {
  console.log('onBtnUpdRowClick called!');
  const reqBody = { 
    'table': slctTable.value,
    'attribute': slctAttribute.value,
    'id': txtbxRowId.value,
    'value': txtbxNewValue.value
  };
  const response = await fetch('/upd-row-page/upd', {
    'method': 'POST',
    'headers': { 'Content-Type': 'application/json' },
    'body': JSON.stringify(reqBody)
  });
  const data = await response.json();
  const spn = document.createElement('span');
  spn.id = 'spn-notification';
  spn.classList.add('notification');
  if (data.success) {
    spn.classList.add('success');
    spn.textContent = `Success!`;
    onSlctTableChange(slctTable);
  } else {
    spn.classList.add('error');
    spn.textContent = `Error! ${data.msg}`;
  }
  const divMain = document.querySelector('#div-main');
  divMain.appendChild(spn);
}