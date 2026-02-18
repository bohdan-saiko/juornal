const body = document.querySelector('body');
const tHead = document.querySelector('thead');
const tBody = document.querySelector('tbody');
const monthToLeft = document.querySelector('#month-left');
const monthToRight = document.querySelector('#month-right');
const monthName = document.querySelector('#month-name');
const addWrapper = document.querySelector('#add-wrapper');
const changeControlButton = document.querySelector('#change-control')

let headerInput;
let controlElement;

let isPopup = false;
let monthArray = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень' ,'Листопад', 'Грудень']
let weekends = [];
let controlType = 'Simple';
let selectedFile;

function createManualControl() {
    let wrapper = document.createElement('div');
    wrapper.classList.add('control');
    addWrapper.appendChild(wrapper);
    controlElement = wrapper;

    let input = document.createElement('input');
    input.classList.add('input');
    input.setAttribute('id', 'add-input');
    input.setAttribute('type', 'text');
    headerInput = input;
    wrapper.appendChild(input);

    let addButton = document.createElement('button');
    addButton.classList.add('header-button');
    addButton.innerText = 'Додати учня';
    addButton.addEventListener('click', () => {
        const name = headerInput.value.trim();
    
        if (name) {
            addUser(name);
            headerInput.value = '';
        }
    });
    wrapper.appendChild(addButton);

    let remButton = document.createElement('button');
    remButton.classList.add('header-button');
    remButton.innerText = 'Видалити учня';
    remButton.addEventListener('click', () => {
        const name = headerInput.value.trim();
    
        if (name) {
            removeRow(name);
            headerInput.value = '';
        }
    });
    wrapper.appendChild(remButton);
}

function createSimpleControl(){
    let wrapper = document.createElement('div');
    wrapper.classList.add('control');
    addWrapper.appendChild(wrapper);
    controlElement = wrapper;

    let inputWrapper = document.createElement('div');
    inputWrapper.classList.add('inputWrapper');
    wrapper.appendChild(inputWrapper);

    let label = document.createElement('label');
    label.setAttribute('for', 'upload');
    label.classList.add('custom-file-button');
    label.innerText = "Вибрати файл";
    inputWrapper.appendChild(label);

    let input = document.createElement('input');
    input.setAttribute('style', 'display:none;')
    input.setAttribute('id', 'upload');
    input.setAttribute('type', 'file');
    inputWrapper.appendChild(input);

    let span = document.createElement('span');
    span.setAttribute('id', 'file-name');
    span.innerText = 'файл не вибрано';
    inputWrapper.appendChild(span)

    let addButton = document.createElement('button');
    addButton.classList.add('header-button');
    addButton.innerText = 'Додати таблицю';
    addButton.addEventListener('click', () => {
        if(!selectedFile) {
            alert("Файл не обрано");
            return
        }

        let reader = new FileReader();
        reader.onload = function (event) {
            let data = new Uint8Array(event.target.result);
            let workbook = XLSX.read(data, { type: 'array' });

            let firstSheetName = workbook.SheetNames[0];
            let sheet = workbook.Sheets[firstSheetName];

            let sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1 })  ;

            let firstColumn = sheetData.map(row => row[0]);

            for(let i = 0; i < firstColumn.length; i++) {
                if (firstColumn[i] && firstColumn[i].toString().trim() !== '') {
                    addUser(firstColumn[i]);
                }
            }
        };

        reader.readAsArrayBuffer(selectedFile);
    });
    wrapper.appendChild(addButton);

    let remButton = document.createElement('button');
    remButton.classList.add('header-button');
    remButton.innerText = 'Видалити все';
    remButton.addEventListener('click', () => {
        tBody.innerHTML = '';

        localStorage.removeItem('users');
        localStorage.setItem('users', JSON.stringify([]));
    });
    wrapper.appendChild(remButton);

    input.addEventListener('change', () => {
        if(input.files.length > 0) {
            let name = input.files[0].name;

            if(name.length > 20) {
                name = name.substring(0, 17) + "...";
            }

            if (!name.endsWith('.xlsx') && !name.endsWith('.xls')) {
                alert("Будь ласка, виберіть Excel файл (.xlsx або .xls)");
                input.value = '';
                selectedFile = null;
                span.textContent = 'файл не вибрано';
                return;
            }

            span.textContent = name

            selectedFile = input.files[0];
        }
    })
}

function changeControl() {
    addWrapper.removeChild(controlElement);

    if (controlType === 'Simple') {
        createManualControl();
        controlType = 'Manual';
    } else if (controlType === 'Manual') {
        createSimpleControl();
        controlType = 'Simple';
    }
    
}

function getCurrentMonth() {
    return JSON.parse(localStorage.getItem('currentMonth'));
}

function getWeekDayName(day, monthIndex) {
    const year = new Date().getFullYear();
    const date = new Date(year, monthIndex, day);
    const daysOfWeek = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    return daysOfWeek[date.getDay()];
}

function getCurrentMonthDays() {
    const currentMonth = getCurrentMonth();
    const year = new Date().getFullYear();
    return new Date(year, currentMonth + 1, 0).getDate();
}

function fillMonth() {
    let array = []

    for (let i = 0; i < monthArray.length; i++) {
        array.push({ name: monthArray[i], misses: fillMisses(i) });
    }

    return array;
}

function fillMisses(monthIndex) {
    const year = new Date().getFullYear();
    const days = new Date(year, monthIndex + 1, 0).getDate();

    let array = [];
    for (let i = 0; i < days; i++) {
        array[i] = { lessons: 0, reason: '' };
    }

    return array;
}

function getUsers() {
    return JSON.parse(localStorage.getItem('users')) || [];
}

function addUser(name) {
    let users = getUsers();
    if (users.find(user => user.name === name)) {
        alert("Користувач з таким ім'ям вже існує");
        return;
    }

    users.push({ name: name, month: fillMonth() });

    localStorage.setItem('users', JSON.stringify(users));
    createRow('td', tBody, false, name);
}

function findUser(name) {
    let users = getUsers();
    return users.find(user => user.name === name);
}

function removeRow(name) {
    let rows = [...tBody.children];

    rows.forEach(row => {
        if (row.firstChild.innerHTML.trim() === name.trim()) {
            row.remove();
        }
    });

    let users = getUsers().filter(user => user.name !== name);
    localStorage.setItem('users', JSON.stringify(users));
}

function updateRows() {
    let rows = [...tBody.children];
    rows.forEach(row => row.remove());

    let users = getUsers();
    users.forEach(user => {
        createRow('td', tBody, false, user.name);
    });
}

function updateHeaderRow() {
    tHead.innerHTML = '';
    weekends = [];
    createRow('th', tHead, true, "Ім'я");
}

function isWeekend(dayNumber) {
    return weekends.includes(dayNumber);
}

function createRow(tag, parent, isHeader, name) {
    let newTr = document.createElement('tr');
    parent.appendChild(newTr);

    let newNameCell = document.createElement(tag);
    newNameCell.classList.add('name');
    newNameCell.innerHTML = name;
    newTr.appendChild(newNameCell);

    let month;
    if (!isHeader) {
        let dataRow = findUser(name);
        if (!dataRow) return;

        let currentMonth = monthArray[getCurrentMonth()];
        month = dataRow.month.find(m => m.name === currentMonth);
    }

    for (let i = 0; i < getCurrentMonthDays(); i++) {
        let newCell = document.createElement(tag);
        newCell.dataset.index = i;

        if (isHeader) {
            const currentMonthIndex = getCurrentMonth();
            const weekDay = getWeekDayName(i + 1, currentMonthIndex);

            if(weekDay === 'Сб' || weekDay === 'Нд'){
                newCell.classList.add('th-black')
                weekends.push(i + 1)
            }

            newCell.innerHTML = (i + 1) + '/' + weekDay;
        }

        if (!isHeader && month && month.misses[i]) {
            if (month.misses[i].lessons !== 0) {
                newCell.innerHTML = month.misses[i].lessons + '/' + month.misses[i].reason;
            }
        }

        if(!isHeader) {
            if(isWeekend(i + 1)) {
                newCell.classList.add('td-black');
            }
        }

        newTr.appendChild(newCell);
    }
}

function updateData(row, index, value) {
    let userName = row.firstChild.innerHTML.trim();
    let users = getUsers();
    let user = users.find(user => user.name === userName);

    if (!user) return;

    let currentMonth = monthArray[getCurrentMonth()];
    let month = user.month.find(m => m.name === currentMonth);

    if (!month) return;

    if (!month.misses) {
        month.misses = [];
    }

    while (month.misses.length <= index) {
        month.misses.push({ lessons: 0, reason: '' });
    }

    month.misses[index] = value;

    localStorage.setItem('users', JSON.stringify(users));
}

function changeCurrentMonth(side) {
    let currentMonth = getCurrentMonth();

    if (currentMonth === 0 && side === -1) {
        currentMonth = 11;
    } else if (currentMonth === 11 && side === 1) {
        currentMonth = 0;
    } else {
        currentMonth += side;
    }

    localStorage.setItem('currentMonth', JSON.stringify(currentMonth));
    monthName.innerHTML = monthArray[currentMonth];
}

function createPopUp(x, y, row, index, cell) {
    let container = document.createElement('div');
    container.classList.add('popup-container');
    container.style.left = x > 1000 ? (x - 200) + 'px' : x + 'px';
    container.style.top = y + 'px';

    let closeButton = document.createElement('img');
    closeButton.src = 'assets/close.png';
    closeButton.classList.add('close');
    closeButton.addEventListener('click', () => {
        document.body.removeChild(container);
        isPopup = false;
    });

    let leftPopUpWrapper = document.createElement('div');
    leftPopUpWrapper.classList.add('left-popup-wrapper');

    let label = document.createElement('label');
    label.classList.add('input-label');
    label.innerHTML = 'Кількість уроків:';

    let inputLessons = document.createElement('input');
    inputLessons.classList.add('input');
    inputLessons.type = 'number';
    inputLessons.min = 0;

    let lessons = 0;
    let selectedReason = 'бп';

    if (cell.innerHTML !== '') {
        let data = cell.innerHTML.split('/');
        lessons = Number(data[0]) || 0;
        selectedReason = data[1] || 'бп';
    }

    inputLessons.value = lessons;

    let radioGroup = document.createElement('div');
    radioGroup.classList.add('radio-group');
    let radioOptions = ['бп', 'пп', 'хв'];

    radioOptions.forEach(option => {
        let radioLabel = document.createElement('label');
        radioLabel.classList.add('label');

        let radioInput = document.createElement('input');
        radioInput.type = 'radio';
        radioInput.name = 'reason';
        radioInput.value = option;
        radioInput.checked = (option === selectedReason);

        radioInput.addEventListener('change', () => {
            selectedReason = option;
        });

        radioLabel.appendChild(radioInput);
        radioLabel.appendChild(document.createTextNode(option));
        radioGroup.appendChild(radioLabel);
    });

    leftPopUpWrapper.appendChild(label);
    leftPopUpWrapper.appendChild(inputLessons);
    leftPopUpWrapper.appendChild(radioGroup);

    let buttonWrapper = document.createElement('div');
    buttonWrapper.classList.add('button-wrapper');

    let confirmButton = document.createElement('button');
    confirmButton.classList.add('popup-button');
    confirmButton.innerHTML = 'Зберегти';
    confirmButton.addEventListener('click', () => {
        let lessons = Number(inputLessons.value);
        if (lessons !== 0) {
            cell.innerHTML = lessons + '/' + selectedReason;
            updateData(row, index, { lessons, reason: selectedReason });
        }

        document.body.removeChild(container);
        isPopup = false;
    });

    let defaultButton = document.createElement('button');
    defaultButton.classList.add('popup-button');
    defaultButton.innerHTML = 'Скинути';
    defaultButton.addEventListener('click', () => {
        cell.innerHTML = '';
        updateData(row, index, { lessons: 0, reason: '' });

        document.body.removeChild(container);
        isPopup = false;
    });

    buttonWrapper.appendChild(confirmButton);
    buttonWrapper.appendChild(defaultButton);

    container.appendChild(closeButton);
    container.appendChild(leftPopUpWrapper);
    container.appendChild(buttonWrapper);

    document.body.appendChild(container);
    isPopup = true;
}

function preloadData() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }

    if (!localStorage.getItem('currentMonth')) {
        localStorage.setItem('currentMonth', JSON.stringify(0));
    }

    createSimpleControl();

    monthName.innerHTML = monthArray[getCurrentMonth()];

    updateHeaderRow();

    let users = getUsers();
    users.forEach(user => createRow('td', tBody, false, user.name));
}

tBody.addEventListener('click', (event) => {
    let cell = event.target;

    if (cell.tagName === 'TD' && cell.dataset.index !== undefined) {
        let row = cell.parentElement;
        let index = Number(cell.dataset.index);

        if (!isPopup) {
            let x = event.clientX;
            let y = event.clientY;
            createPopUp(x, y, row, index, cell);
        }
    }
});

monthToLeft.addEventListener('click', () => {
    changeCurrentMonth(-1);
    updateHeaderRow();
    updateRows();
});

monthToRight.addEventListener('click', () => {
    changeCurrentMonth(1);
    updateHeaderRow();
    updateRows();
});

changeControlButton.addEventListener('click', () => {
    changeControl()
})

preloadData();
