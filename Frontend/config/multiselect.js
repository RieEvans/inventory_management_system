export function attachRowSelection({ row, id, dataMap, selectedRows, onSelect }) {
    row.addEventListener('click', (e) => {
        const data = dataMap.get(id);
        const isMultiSelect = e.ctrlKey || e.metaKey;

        if (!isMultiSelect) {
            document.querySelectorAll('.selected-row').forEach(r => r.classList.remove('selected-row'));
            selectedRows.length = 0;
        }

        if (row.classList.contains('selected-row')) {
            row.classList.remove('selected-row');
            const index = selectedRows.findIndex(item => item.Id === id);
            if (index !== -1) selectedRows.splice(index, 1);
        } else {
            row.classList.add('selected-row');
            if (!selectedRows.some(item => item.Id === id)) {
                selectedRows.push(data);
            }
        }

        if (typeof onSelect === 'function') {
            onSelect([...selectedRows]);
        }
    });
}
