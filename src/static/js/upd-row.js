import { fillWithOptions, fetchTables, fetchTableAttributes, fetchTableData, createNotification, createView } from "./shared.js";

const slctTable = document.querySelector('#slct-table');
const slctAttribute = document.querySelector('#slct-attribute');
const btnUpdRow = document.querySelector('#btn-upd-row');
const txtbxRowId = document.querySelector('#txtbx-row-id');
const txtbxNewValue = document.querySelector('#txtbx-new-value');

fillWithOptions(slctTable, await fetchTables(['place']));

slctTable.addEventListener('change', (e) => onSlctTableChange(e.target));
btnUpdRow.addEventListener('click', (e) => onBtnUpdRowClick(e.target));

onSlctTableChange(slctTable);

async function onSlctTableChange(slct) {
  console.log('onSlctTableChange called!');
  const attrNames = await fetchTableAttributes(slct.value, true, true)
  const rows = await fetchTableData(slct.value);
  slctAttribute.replaceChildren();
  fillWithOptions(slctAttribute, attrNames.slice(1));
  createView(attrNames, rows, document.querySelector('#div-view'));
}

async function onBtnUpdRowClick(btn) {
  console.log('onBtnUpdRowClick called!');

  const divMain = document.querySelector('#div-main');

  const reqBody = { 
    'table': slctTable.value,
    'attribute': slctAttribute.value,
    'id': txtbxRowId.value,
    'value': txtbxNewValue.value
  };

  if (reqBody.id === '' || reqBody.value === '') {
    const notification = {
      'success': false,
      'msg': 'Не все поля заполнены.'
    };
    createNotification(notification, divMain)
    return;
  }

  if (!confirm('Вы уверены, что хотите обновить данную запись?')) {
    return;
  }

  const response = await fetch('/upd-row-page/upd', {
    'method': 'POST',
    'headers': { 'Content-Type': 'application/json' },
    'body': JSON.stringify(reqBody)
  });

  const data = await response.json();

  createNotification(data, divMain);
  if (data.success) {
    const attrNames = await fetchTableAttributes(slctTable.value, true, true)
    const rows = await fetchTableData(slctTable.value);
    createView(attrNames, rows, document.querySelector('#div-view'));
  }
}

