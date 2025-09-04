export function setSelectAllCheckbox(selectAllId, checkboxClass, selectedRows, customerMap) {
    const selectAllCheckbox = document.getElementById(selectAllId)

    if (!selectAllCheckbox) return

    selectAllCheckbox.addEventListener('change', function () {
        const allCheckboxes = document.querySelectorAll(`.${checkboxClass}`)
        selectedRows.length = 0;

        allCheckboxes.forEach(cb => {
            const row = cb.closest('tr')
            const id = Number(cb.dataset.id)
            const data = customerMap.get(id)

            cb.checked = this.checked

            if (this.checked) {
                row.classList.add('selected-row')

                if (!selectedRows.some(item => item.Id === id)) {
                    selectedRows.push(data)
                }
            } else {
                row.classList.remove('selected-row')

                const index = selectedRows.findIndex(item => item.Id === id)
                if (index !== -1) {
                    selectedRows.splice(index, 1)
                }
            }
        })
    })
}

export function toggleAllCheckboxes(checkboxClass, selectedRows, customerMap, select = true) {
    const checkboxes = document.querySelectorAll(`.${checkboxClass}`);
    selectedRows.length = 0;

    checkboxes.forEach(cb => {
        cb.checked = select;
        const row = cb.closest('tr');
        const id = Number(cb.dataset.id);
        const data = customerMap.get(id);

        if (select) {
            row.classList.add('selected-row');
            if (data && !selectedRows.some(item => item.Id === id)) {
                selectedRows.push(data);
            }
        } else {
            row.classList.remove('selected-row');
        }
    });
}


