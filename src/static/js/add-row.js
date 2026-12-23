import { fillWithOptions, fetchTables, fetchTableAttributes, createNotification } from './shared.js';

const slctTable = document.getElementById('slct-table');
const btnAddRow = document.getElementById('btn-add-row');
const tables = await fetchTables()
fillWithOptions(slctTable, tables);

slctTable.addEventListener('change', (e) => onSlctTableChange(e.target));
btnAddRow.addEventListener('click', onBtnAddRowClick);

onSlctTableChange(slctTable)

async function createAttributesInputs(attrNameToType) {
  const typeToPlaceholder = {
    'INTEGER': 'Целочисленное (5, 32)',
    'TEXT': 'Текст (Мечта - таблетка, если жизнь - спазм)',
    'FLOAT': 'Число с плавающей точкой (3.14, 2.892398345)'
  };
  const divTxtbxs = document.querySelector('#div-txtbxs');
  divTxtbxs.replaceChildren();
  const attrNames = Object.keys(attrNameToType);
  for (let i = 0; i < attrNames.length; i++) {
    const divAttribute = document.createElement('div');
    divAttribute.id = `div-attribute-value-${i}`;

    const attrName = attrNames[i];
    const attrType = attrNameToType[attrName];

    const txtbx = document.createElement('input');
    txtbx.id = `txtbx-attribute-value-${i}`
    txtbx.name = txtbx.id;
    txtbx.className = 'attribute';
    txtbx.type = 'text';
    txtbx.placeholder = typeToPlaceholder[attrType];

    const label = document.createElement('label');
    label.for = txtbx.name;
    label.textContent = attrName;

    divAttribute.appendChild(label);
    divAttribute.appendChild(txtbx);
    divTxtbxs.appendChild(divAttribute);
  }
}

async function onSlctTableChange(slct) {
  console.log('Slct value changed!');
  const attrNameToType = await fetchTableAttributes(slct.value, false);
  createAttributesInputs(attrNameToType);
}

async function onBtnAddRowClick() {
  const txtbxs = document.querySelectorAll('.attribute');
  const chosenTable = slctTable.value;
  const reqBody = {'table': chosenTable, 'values': []};
  const divMain = document.querySelector('#div-main');

  let isFilledFully = true;

  for (let i = 0; i < txtbxs.length; i++) {
    const id = String(txtbxs[i].id);
    const value = txtbxs[i].value;
    if (value === '') {
      isFilledFully = false;
      console.log(`Textbox \'${id}\' is not filled.`);
      break;
    }
    reqBody['values'].push(value);
  }

  if (isFilledFully) {
    const response = await fetch('/add-row-page/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reqBody)
    });
    
    const data = await response.json();
    createNotification(data, dvMain);
  } else {
    const notification = { 
      'success': false,
      'msg': 'Не все поля были заполнены.' 
    };
    createNotification(notification, divMain);
    return;
  }
}
