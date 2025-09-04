import {fetchCustomers} from '../config/customer.js'

export function enableColumnToggle(tableId, contextMenuId, toggleableColumnNames) {
    const table = document.getElementById(tableId);
    const headerRow = table.querySelector('thead tr');
    const contextMenu = document.getElementById(contextMenuId);

    if (!table || !headerRow || !contextMenu) {
        console.warn('Table or context menu element not found');
        return;
    }

    const thElements = headerRow.querySelectorAll('th');
    const toggleableColumns = toggleableColumnNames.map(name => ({ text: name }));

    toggleableColumns.forEach(col => {
        for (let i = 0; i < thElements.length; i++) {
            if (thElements[i].innerText.trim() === col.text) {
                col.index = i;
                break;
            }
        }
    });

    // Right-click on header row
    headerRow.addEventListener('contextmenu', function (e) {
        e.preventDefault();

        contextMenu.innerHTML = '';
        toggleableColumns.forEach(col => {
            const li = document.createElement('li');
            const th = thElements[col.index];
            const isVisible = th.style.display !== 'none';

            li.innerHTML  = (isVisible ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>') + ' ' + col.text;
            li.style.padding = '4px 8px';
            li.style.cursor = 'pointer';

            li.addEventListener('click', function () {
                toggleColumn(col.index, !isVisible);
                contextMenu.style.display = 'none';
            });

            contextMenu.appendChild(li);
        });

        // Position and show menu
        contextMenu.style.left = e.pageX + 'px';
        contextMenu.style.top = e.pageY + 'px';
        contextMenu.style.display = 'block';
    });

    document.addEventListener('click', function () {
        contextMenu.style.display = 'none';
    });

    function toggleColumn(index, show) {
        const displayStyle = show ? '' : 'none';
        thElements[index].style.display = displayStyle;

        const rows = table.querySelectorAll('tbody tr');
        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells[index]) {
                cells[index].style.display = displayStyle;
            }
        });
    }
}

export async function paginateTable(tableId, rowsPerPage = 50) {
    const table = document.getElementById(tableId);
    const tbody = table.querySelector('tbody');

    let currentPage = 1;
    const paginationContainerId = `${tableId}_pagination`;

    // Remove old pagination if exists
    const oldPagination = document.getElementById(paginationContainerId);
    if (oldPagination) oldPagination.remove();

    const paginationContainer = document.createElement('div');
    paginationContainer.id = paginationContainerId;
    paginationContainer.style.marginTop = '10px';
    paginationContainer.style.textAlign = 'center';
    table.insertAdjacentElement('afterend', paginationContainer);

    function getRows() {
        return Array.from(tbody.querySelectorAll('tr'));
    }

    function renderTablePage(page) {
        const allRows = getRows();

        let totalPages = Math.ceil(allRows.length / rowsPerPage);
        if (page > totalPages && totalPages > 0) {
            currentPage = totalPages;
        }

        const start = (currentPage - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        // Clear and re-render the rows
        tbody.innerHTML = '';
        for (let i = start; i < end && i < allRows.length; i++) {
            const clonedRow = allRows[i].cloneNode(true);
            tbody.appendChild(clonedRow);
        }

        renderPaginationControls(allRows.length);
    }

    function createStyledButton(text, disabled, onClick) {
        const btn = document.createElement('button');
        btn.addEventListener('click', onClick);
        btn.textContent = text;
        btn.disabled = disabled;
        btn.style.backgroundColor = 'blueviolet';
        btn.style.color = 'white';
        btn.style.fontWeight = 'bold';
        btn.style.border = 'none';
        btn.style.padding = '6px 12px';
        btn.style.margin = '0 4px';
        btn.style.borderRadius = '5px';
        btn.style.cursor = 'pointer';
        return btn;
    }

    function renderPaginationControls(totalRowCount) {
        const totalPages = Math.ceil(totalRowCount / rowsPerPage);

        paginationContainer.innerHTML = '';

        const prevBtn = createStyledButton('Previous', currentPage === 1, () => {
            if (currentPage > 1) {
                currentPage--;
                renderTablePage(currentPage);
            }
        });

        const nextBtn = createStyledButton('Next', currentPage === totalPages || totalPages === 0, () => {
            if (currentPage < totalPages) {
                currentPage++;
                renderTablePage(currentPage);
            }
        });

        const pageInfo = document.createElement('span');
        pageInfo.textContent = ` Page ${currentPage} of ${totalPages || 1} `;
        pageInfo.style.margin = '0 8px';

        paginationContainer.appendChild(prevBtn);
        paginationContainer.appendChild(pageInfo);
        paginationContainer.appendChild(nextBtn);
    }

    await fetchCustomers();
    renderTablePage(currentPage);
}




