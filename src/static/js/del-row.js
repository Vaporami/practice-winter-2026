import { fillWithOptions, fetchTables, fetchTableAttributes, fetchTableData, createNotification, createView } from "./shared.js";

const slctTable = document.querySelector('#slct-table');
const txtbxRowId = document.querySelector('#txtbx-row-id');
const btnDelRow = document.querySelector('#btn-del-row');

fillWithOptions(slctTable, await fetchTables(['place']));

slctTable.addEventListener('change', (e) => onSlctTableChange(e.target));
onSlctTableChange(slctTable);

btnDelRow.addEventListener('click', (e) => onBtnDelRowClick(e.target))

async function onSlctTableChange(slct) {
  console.log('onSlctTableChange called!');
  const attrNames = await fetchTableAttributes(slct.value, true, true);
  const rows = await fetchTableData(slct.value);
  createView(attrNames, rows, document.querySelector('#div-view'));
}

async function onBtnDelRowClick(btn) {
  const divMain = document.querySelector('#div-main');

  const reqBody = {
    'table': slctTable.value,
    'id': txtbxRowId.value,
  };

  if (reqBody.id === '') {
    const notification = {
      'success': false,
      'msg': 'ID записи не был введен.'
    };
    createNotification(notification, divMain)
    return;
  }
  
  if (!confirm('Вы уверены, что хотите удалить данную запись?')) {
    return;
  }

  const response = await fetch('/del-row-page/del', {
    'method': 'POST',
    'headers': { 'Content-Type': 'application/json' },
    'body': JSON.stringify(reqBody)
  });

  const data = await response.json();

  createNotification(data, divMain);
  onSlctTableChange(slctTable);
}
