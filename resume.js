const tBody = document.querySelector('tbody');
const resultButton = document.querySelector('#result-button');
const firstInput = document.querySelector("#first-input");
const lastInput = document.querySelector("#last-input");

function fillData(misses, parent) {     
    for (let i = 0; i < 4; i++) {
        let newCell = document.createElement('td');
        parent.appendChild(newCell);
        newCell.innerHTML = misses[i].days + '/' + misses[i].lessons;
    }
}

function parseMonth(month, goal) {
    const monthArray = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень' ,'Листопад', 'Грудень'];

    if (goal === 'str') {
        return monthArray[month];
    }

    if (goal === 'num') {
        return monthArray.indexOf(month);
    }
}

function basicFill(month, i, misses) {
    const miss = month.misses[i];

    if (miss.lessons !== 0) {
        misses[0].days++;
        misses[0].lessons += miss.lessons;

        if (miss.reason === 'хв') {
            misses[1].days++;
            misses[1].lessons += miss.lessons;
        }

        if (miss.reason === 'пп') {
            misses[2].days++;
            misses[2].lessons += miss.lessons;
        }

        if (miss.reason === 'бп') {
            misses[3].days++;
            misses[3].lessons += miss.lessons;
        }
    }
}

function createResults(first, last) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');

    users.forEach(userData => {
        const misses = [
            { days: 0, lessons: 0 },
            { days: 0, lessons: 0 },
            { days: 0, lessons: 0 },
            { days: 0, lessons: 0 }
        ];
    
        const newTr = document.createElement('tr');
        tBody.appendChild(newTr);
    
        const newNameCell = document.createElement('td');
        newNameCell.classList.add('name');
        newNameCell.innerHTML = userData.name;
        newTr.appendChild(newNameCell);

        const userMonths = userData.month;
        userMonths.forEach(month => {
            const currentMonth = parseMonth(month.name, 'num');
            if (last >= first) {
                if (currentMonth >= first && currentMonth <= last) {
                    for (let i = 0; i < month.misses.length; i++) {
                        basicFill(month, i, misses);
                    }
                }
            } else {
                if (currentMonth <= first && currentMonth >= last) {
                    for (let i = 0; i < month.misses.length; i++) {
                        basicFill(month, i, misses);
                    }
                }
            }
        });

        fillData(misses, newTr);
    });
}

function getSelectedMonth() {
    return JSON.parse(localStorage.getItem('selectedMonth'));
}

function preloadData() {
    if (!getSelectedMonth()) {
        localStorage.setItem('selectedMonth', JSON.stringify({ first: 0, last: 11 }));
    }

    const selectedMonthes = getSelectedMonth();
    createResults(selectedMonthes.first, selectedMonthes.last);
}

function updateData(first, last) {
    const rows = [...tBody.children];
    rows.forEach(row => row.remove());

    createResults(first, last);
}

resultButton.addEventListener('click', () => {
    const firstMonth = parseInt(firstInput.value) - 1;
    const lastMonth = parseInt(lastInput.value) - 1;

    if (!isNaN(firstMonth) && !isNaN(lastMonth)) {
        localStorage.setItem('selectedMonth', JSON.stringify({ first: firstMonth, last: lastMonth }));
        updateData(firstMonth, lastMonth);
    }
});

preloadData();
