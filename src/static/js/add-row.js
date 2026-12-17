import { fetchTables, fetchTableAttributes } from './shared.js';

const slct = document.getElementById('slct-table');
const tables = await fetchTables()
fillWithOptions(slct, tables);

const typeToPlaceholder = {
  'INTEGER': 'Целочисленное (5, 32)',
  'TEXT': 'Текст (Мечта - таблетка, если жизнь - спазм)',
  'FLOAT': 'Число с плавающей запятой (3.14, 2.892398345)'
};

document.getElementById('slct-table')
  .addEventListener('change', async function() {
    console.log(1);
    if (slct.value !== 'NONE') {
      const nameToType = await fetchTableAttributes(slct.value);
      createAttributesInputs(nameToType);
    }
  });

function fillWithOptions(slct, values) {
  for (let i = 0; i < values.length; i++) {
    const option = document.createElement('option');
    option.value = values[i];
    option.textContent = values[i];
    slct.appendChild(option);
  }
}

async function createAttributesInputs(nameToType) {
  const divTxtbxs = document.querySelector('#div-txtbxs');
  divTxtbxs.replaceChildren();
  const keys = Object.keys(nameToType);
  for (let i = 0; i < keys.length; i++) {
    const divAttribute = document.createElement('div');
    divAttribute.id = `div-attribute-value-${i}`;
    const name = keys[i];
    const type = nameToType[name];
    const txtbx = document.createElement('input');
    txtbx.id = `txtbx-attribute-value-${i}`
    txtbx.name = txtbx.id;
    txtbx.class = 'txtbx';
    txtbx.type = 'text';
    txtbx.placeholder = typeToPlaceholder[type];

    const label = document.createElement('label');
    label.for = txtbx.name;
    label.textContent = name;
    divAttribute.appendChild(label);
    divAttribute.appendChild(txtbx);
    divTxtbxs.appendChild(divAttribute);
  }
}
