import { fetchTables, fetchTableAttributes } from './shared.js';

const slctTable = document.getElementById('slct-table');
const btnAddRow = document.getElementById('btn-add-row');
const tables = await fetchTables()
fillWithOptions(slctTable, tables);

slctTable.addEventListener('change', onSlctTableChange);
btnAddRow.addEventListener('click', onBtnAddRowClick);

onSlctTableChange()

function fillWithOptions(select, values) {
  for (let i = 0; i < values.length; i++) {
    const option = document.createElement('option');
    option.value = values[i];
    option.textContent = values[i];
    select.appendChild(option);
  }
}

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

async function onSlctTableChange() {
  if (slctTable.value !== 'NONE') {
    console.log('Slct value changed!');
    const attrNameToType = await fetchTableAttributes(slctTable.value);
    createAttributesInputs(attrNameToType);
  }
}

async function onBtnAddRowClick() {
  const txtbxs = document.querySelectorAll('.attribute');
  console.log(`txtbxs.length ${txtbxs.length}`)
  const chosenTable = slctTable.value;
  const reqBody = {'table': chosenTable, 'values': []};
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
    document.querySelector('#div-main #spn-notification')?.remove();
    const data = await response.json();
    const divMain = document.querySelector('#div-main');
    const spn = document.createElement('span');
    spn.id = 'spn-notification';
    spn.classList.add('notification');
    if (data.success) {
      spn.classList.add('success');
      spn.textContent = `Success!`;
    } else {
      spn.classList.add('error');
      spn.textContent = `Error! ${data.msg}`;
    }
    divMain.appendChild(spn);
  }
}
