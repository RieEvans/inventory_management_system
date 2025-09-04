import { setSelectAllCheckbox, toggleAllCheckboxes } from '../config/checkbox.js'

let selectedRows = [];
let customerMap = new Map();
let customerToDelete = null;

export function customerEventHandler () {
    const closeSuccessModalMessage = document.getElementById('closeSuccessModalMessage');
    if (closeSuccessModalMessage) closeSuccessModalMessage.addEventListener('click', closeSuccessModal)
}

export function resetForm() {
    const form = document.querySelector('#customerModal form');
    if (form) form.reset();

    const idField = document.getElementById('customerId');
    if (idField) idField.value = '';
}

export function openCustomerModal() {
    resetForm();
    document.getElementById('customerModalTitle').innerText = 'Add Customer';
    document.getElementById('customerModal').style.display = 'flex';
}

export function closeCustomerModal() {
    document.getElementById('customerModal').style.display = 'none';
}

function customerFormToEdit(customer) {
    document.getElementById('customerModalTitle').innerText = 'Edit Customer';
    document.getElementById('customerModal').style.display = 'flex';

    const fieldMap = {
        customerId: 'Id',
        CustomerAccountCode: 'CustomerAccountCode',
        FirstName: 'FirstName',
        MiddleName: 'MiddleName',
        LastName: 'LastName',
        customerAddress: 'Address',
        customerContact: 'ContactNumber',
        emailAddress: 'EmailAddress',
    }

    for (const [elementId, customerKey] of Object.entries(fieldMap)) {
        const element = document.getElementById(elementId)
        if (element) {
            element.value = customer[customerKey] || ''
        }
    }
}

// Get Customers
export async function fetchCustomers(role) {
    const token = localStorage.getItem('token');
    const tbody = document.getElementById('customerTableBody');
    const style = document.createElement('style');

    if (!tbody) {
        console.warn('customerTableBody not found — skipping fetch.');
        return;
    }

    try {
        if (!token) {
            alert('session expired. Please log in again.')
            window.location.href = '../view/login.html'
            return
        }

        const response = await fetch(`${routes.customers}/get_customer`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.status === 403 || response.status === 401) {
            alert('Your session has expired or you do not have access. Please log in again.');
            localStorage.removeItem('token')
            window.location.href = '../view/login.html'
            return
        }

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        tbody.innerHTML = '';

        if (!result.data || result.data.length === 0) {
            const emptyRow = document.createElement('tr');
            emptyRow.innerHTML = `
                <td colspan="6" style="text-align: center; color: #888;">No Records found.</td>
            `;
            tbody.appendChild(emptyRow);
            return;
        }

        style.textContent = `
            .selected-row {
                background-color: #ff962f !important;
            }
        `;
        document.head.appendChild(style);

        result.data.forEach((customer, index) => {
            customerMap.set(customer.Id, customer);
            const row = document.createElement('tr');

            if (index % 2  === 0) {
                row.style.backgroundColor = '#B9E4C9';
            }

            let actionButtons = '';

            if (role === 'Admin' || role === 'Encoder') {
                actionButtons = `
                    <button class="editButton">Edit</button>
                    <button class="deleteButton">Delete</button>
                `;
            }

            row.innerHTML = `
                <tr>
                    <td><input type="checkbox" class="rowCheckbox" data-id="${customer.Id}"></td>
                    <td style="display: none;">${customer.Id}</td>
                    <td>${customer.CustomerAccountCode || ''}</td>
                    <td style='display: none;'>${customer.FirstName || ''}</td>
                    <td style='display: none;'>${customer.MiddleName || ''}</td>
                    <td style='display: none;'>${customer.LastName || ''}</td>
                    <td>${customer.CustomerName || ''}</td>
                    <td <th style="display: none;"></th>${customer.Address || ''}</td>
                    <td>${customer.EmailAddress || ''}</td>
                    <td>${customer.ContactNumber || ''}</td>
                    <td class="actionColumn">${actionButtons}</td>
                </tr>
            `;

            row.querySelector('.rowCheckbox').addEventListener('change', function () {
                const id = Number(this.dataset.id);
                const data = customerMap.get(id);

                if (this.checked) {
                    row.classList.add('selected-row');
                    if (!selectedRows.some(item => item.id === id)) {
                        selectedRows.push(data);
                    }
                } else {
                    row.classList.remove('selected-row');
                    const index = selectedRows.findIndex(item => item.Id === id);
                    if (index !== -1) {
                        selectedRows.splice(index, 1);
                    }
                }
            });

            const editBtn = row.querySelector('.editButton');
            if (editBtn) {
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    customerFormToEdit(customer);
                });
            }

            const deleteBtn = row.querySelector('.deleteButton');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    showDeleteModal(customer);
                });
            }

            tbody.appendChild(row);
        });

        // Handle Select All Checkbox
        const oldCheckbox = document.getElementById('selectAllCheckbox');
        if (oldCheckbox) {
            const newCheckbox = oldCheckbox.cloneNode(true);
            oldCheckbox.replaceWith(newCheckbox);
            newCheckbox.addEventListener('click', () => {
                setSelectAllCheckbox('selectAllCheckbox', 'rowCheckbox', selectedRows, customerMap);
            }, { once: true });
        }

        // Handle Delete Selected
        const deleteBtn = document.getElementById('btnDeleteSelected');
        if (deleteBtn) {
            const newDeleteBtn = deleteBtn.cloneNode(true);
            deleteBtn.replaceWith(newDeleteBtn);
            newDeleteBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                await deleteSelectedCustomer(selectedRows);
            });
        }
    } catch (error) {
        console.error('Error fetching customers:', error);
        alert('An error occurred while fetching customer data. Please try again.');
    }
}


// Save and Update
export async function saveCustomer(e) {
    e.preventDefault();
    const id = document.getElementById('customerId').value;
    const params = {
        Id: id || null,
        CustomerAccountCode: document.getElementById('CustomerAccountCode').value,
        FirstName: document.getElementById('FirstName').value,
        MiddleName: document.getElementById('MiddleName').value,
        LastName: document.getElementById('LastName').value,
        Address: document.getElementById('customerAddress').value,
        ContactNumber: document.getElementById('customerContact').value,
        EmailAddress: document.getElementById('emailAddress').value
    }

    const url = `${routes.customers}/save`

    const res = await fetch(url, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(params),
    })

    if (res.status === 403 || res.status === 401) {
        alert('Your session has expired or you do not have access. Please log in again.');
        localStorage.removeItem('token')
        window.location.href = '../view/login.html'
        return
    }

    const result = await res.json()

    if (result.success) {
        closeCustomerModal()
        fetchCustomers(window.currentUserRole)
        resetForm()
        showSuccessModal('Customer Added Successfully.')
    } else {
        alert(result.error_message)
    }
}

export function showDeleteModal(customer) {
    customerToDelete = customer
    const message = document.getElementById('deleteMessage')
    message.textContent = `Are you sure you want to delete customer "${customer.CustomerAccountCode}"?`
    document.getElementById('deleteModal').style.display = 'flex'
}

export function closeDeleteModal() {
    document.getElementById('deleteModal').style.display = 'none'
    customerToDelete = null
}

export async function confirmDeleteCustomer() {
    if (!customerToDelete) return;

    const { Id, CustomerAccountCode } = customerToDelete;
    const res = await fetch(`${routes.customers}/delete`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ Id, CustomerAccountCode })
    })

    const result = await res.json()
    closeDeleteModal()
    if (result.success) {
        fetchCustomers(window.currentUserRole)
    } else {
        alert(result.error_message)
    }
}

async function deleteSelectedCustomer (selectedRows) {
    if (selectedRows.length === 0) {
        alert('Please select at least one customer to delete.')
        return
    }
    
    const confirmDelete = confirm(`Are you sure you want to delete ${selectedRows.length} selected customer(s)?`)
    if (!confirmDelete) return

    const token = localStorage.getItem('token')

    for (const customer of selectedRows) {
        const response = await fetch(`${routes.customers}/delete`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ Id: customer.Id, CustomerAccountCode: customer.CustomerAccountCode })
        })
        const result = await response.json()
        if(result.success) {
            const selectAll = document.getElementById('selectAllCheckbox')
            if (selectAll) selectAll.checked = false;
        }
        if (!result.success) {
            console.warn(`Failed to delete customer ${customer.Id}: ${result.error_message}`)
        }
    }
    selectedRows.length = 0
    fetchCustomers(window.currentUserRole)
}

export function resetSelection() {
    selectedRows.length = 0;
    customerMap.clear()

    const checkboxes = document.querySelectorAll('.rowCheckbox');
    checkboxes.forEach(cb => {
        cb.checked = false
        cb.closest('tr')?.classList.remove('selected-row');
    })

    const selectAll = document.getElementById('selectAllCheckbox');
    if (selectAll) selectAll.checked = false;
}


export async function reloadCustomerTable() {
    selectedRows = []
    customerMap.clear()
    const selectAll = document.getElementById('selectAllCheckbox')
    if (selectAll) selectAll.checked = false;
    await fetchCustomers(window.currentUserRole)
}


export async function importCustomerFile(event) {
    const file = event.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        try {
            const res = await fetch(`${routes.customers}/import`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(jsonData)
            })

            if (res.status === 403 || res.status === 401) {
                alert('Your session has expired or you do not have access. Please log in again.');
                localStorage.removeItem('token')
                window.location.href = '../view/login.html'
                return
            }

            const result = await res.json();
            if (result.success) {
                alert(`Imported ${result.imported_records_count} records!`);
                if (result.message.length) {
                    console.warn("Some records had issues:", result.message);
                }
                fetchCustomers(window.currentUserRole)
            } else {
                alert('Import failed: ' + result.error_message);
            }
        } catch (err) {
            console.error('Error importing file:', err);
            alert('Something went wrong during import.');
        }
    }
    reader.readAsArrayBuffer(file);
}


export function exportCustomerTableToXLSX() {
    const table = document.getElementById('customerTable');
    const rows = Array.from(table.querySelectorAll('tr'));

    const excludedColumns = ['ID', 'Customer Name', 'Actions'];

    const headerRenameMap = {
        'Code': 'CustomerAccountCode',
        'First Name': 'FirstName',
        'Middle Name': 'MiddleName',
        'Last Name': 'LastName',
        'Email Address': 'EmailAddress',
        'Contact': 'ContactNumber',
        'Address': 'Address'
    };

    const headerCells = Array.from(rows[0].querySelectorAll('th'));
    const includedIndexes = headerCells
        .map((th, idx) => {
            const text = th.innerText.trim();
            const shouldInclude = !excludedColumns.includes(text) && idx !== 0;
            return shouldInclude ? { header: text, idx } : null;
        })
        .filter(Boolean);

    const renamedHeaders = includedIndexes.map(({ header }) => headerRenameMap[header] || header);

    const data = [];

    for (let i = 1; i < rows.length; i++) {
        const cells = Array.from(rows[i].querySelectorAll('td'));
        const rowData = {};

        includedIndexes.forEach(({ header, idx }) => {
            const renamedKey = headerRenameMap[header] || header;
            rowData[renamedKey] = cells[idx]?.innerText.trim() ?? '';
        });

        data.push(rowData);
    }

    const worksheet = XLSX.utils.json_to_sheet(data, { header: renamedHeaders });

    const colWidths = renamedHeaders.map(header => {
        const maxLen = Math.max(
            header.length,
            ...data.map(row => (row[header] ? row[header].toString().length : 0))
        );
        return { wch: maxLen + 2 };
    });
    worksheet['!cols'] = colWidths;

    renamedHeaders.forEach((header, colIdx) => {
        const cellAddress = XLSX.utils.encode_cell({ r: 0, c: colIdx });
        if (worksheet[cellAddress]) {
            worksheet[cellAddress].s = {
                font: { bold: true, name: 'Arial', sz: 12 },
                alignment: { horizontal: 'center', vertical: 'center' }
            };
        }
    });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');

    XLSX.writeFile(workbook, 'customers.xlsx', {
        bookType: 'xlsx',
        type: 'binary',
        cellStyles: true
    });
}

function showSuccessModal(message) {
    document.getElementById('successModalMessage').textContent = message;
    document.getElementById('successModal').style.display = 'flex';
}

function closeSuccessModal() {
    document.getElementById('successModal').style.display = 'none';
}

