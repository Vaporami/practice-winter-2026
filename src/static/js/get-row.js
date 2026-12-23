import { fetchTables, fetchTableAttributes, fetchTableData, fillWithOptions, createNotification, createView } from "./shared.js";

const slctTable = document.querySelector('#slct-table');
const slctAttribute = document.querySelector('#slct-attribute');
const txtbxValueToFind = document.querySelector('#txtbx-value-to-find');
const btnGetRow = document.querySelector('#btn-get-row');

fillWithOptions(slctTable, await fetchTables());

slctTable.addEventListener('change', (e) => onSlctTableChange(e.target));
btnGetRow.addEventListener('click', (e) => onBtnGetRowClick(e.target));

onSlctTableChange(slctTable);

async function onSlctTableChange(slct) {
  console.log('onSlctTableChange called!');
  const attrNames = await fetchTableAttributes(slct.value, true, true);
  const rows = await fetchTableData(slct.value);
  slctAttribute.replaceChildren();
  fillWithOptions(slctAttribute, attrNames);
  createView(attrNames, rows, document.querySelector('#div-view'));
}

async function onBtnGetRowClick(btn) {
  console.log('onBtnGetRowClick() called!');

  const reqBody = {
    'table': slctTable.value,
    'attribute': slctAttribute.value,
    'value': txtbxValueToFind.value
  };

  if (reqBody.value === '') {
    const attrNames = await fetchTableAttributes(slctTable.value, true, true);
    const rows = await fetchTableData(slctTable.value);
    createView(attrNames, rows, document.querySelector('#div-view'));
    return;
  }

  const response = await fetch('/get-row-page/get', {
    'method': 'POST',
    'headers': { 'Content-Type': 'application/json' },
    'body': JSON.stringify(reqBody)
  });

  const data = await response.json();
  createNotification(data, document.querySelector('#div-main'));
  if (data.success) {
    const attrNames = await fetchTableAttributes(slctTable.value, true, true);
    const rows = data.rows;
    createView(attrNames, rows, document.querySelector('#div-view'));
  }
}