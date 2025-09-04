const token = localStorage.getItem('token');
let isNew = false
let currentEditId = null
let salesTransactionToDelete = null;
let salesDetailMaps = new Map();
let selectedRows = [];

export async function salesModalFormEvent (roles) {
    handleButtonsDependsOnRole(roles)
    const addSalesBtn = document.querySelector('.addSalesBtn');
    const cancelSalesBtn = document.getElementById('cancelSalesBtn');
    const salesModal = document.getElementById('salesModal');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const approveSalesBtn = document.getElementById('approveSalesBtn');
    const disapproveSalesBtn = document.getElementById('disapproveSalesBtn');
    const closeSuccessModalMessage = document.getElementById('closeSuccessModalMessage');
    const closeErrorModalBtn = document.getElementById('closeErrorModalBtn');
    const salesForm = document.getElementById('salesForm')
    const confirmSalesModal = document.getElementById('confirmSalesModal')
    const confirmSalesMessage = document.getElementById('confirmSalesMessage')
    const cancelApproveDisapproveSalesBtn = document.getElementById('cancelApproveDisapproveSalesBtn')
    const confirmApproveDisapproveSalesBtn = document.getElementById('confirmApproveDisapproveSalesBtn')
    const productTypeSelect = document.getElementById('Type')

    const clearInputs = (container) => {
        if (!container) return;
        const inputs = container.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            if (input.type === 'checkbox' || input.type === 'radio') {
                input.checked = false;
            } else {
                input.value = '';
            }
        })
    }

    const clearSalesFormInput = () => {
        clearInputs(salesForm)
    };

    const closeModal = () => {
        salesModal.style.display = 'none';
        document.querySelector('.salesModalTag').textContent = 'Add New Sale';
        clearSalesFormInput();
    }


    const getValue = id => document.getElementById(id)?.value || '';

    const collectFormData = () => {
        const type = getValue('Type');

        let formData = {
            CustomerId: getValue('CustomerId'),
            Type: type,
            ProductId: getValue('ProductId'),
        };

        if (type === 'Goods') {
            formData.Quantity = getValue('Quantity');
            formData.OrderQuantity = getValue('OrderQuantity');
            formData.UnitPrice = getValue('UnitPrice');
            formData.TotalAmount = getValue('TotalAmount');
        }

        if (!isNew && currentEditId !== null) {
            formData.Id = currentEditId;
        }

        return formData;
    };



    if (addSalesBtn) addSalesBtn.addEventListener('click', () => {
        salesModal.style.display = 'flex';
        isNew = true;
        currentEditId = null;
        productTypeSelect.disabled = false
    });
    if (cancelSalesBtn) cancelSalesBtn.addEventListener('click', () => (closeModal()))
    if (salesModal) salesModal.addEventListener('submit', e => (e.preventDefault(), saveSalesTransaction(collectFormData(), clearSalesFormInput())));
    if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', () => {document.getElementById('deleteSalesModal').style.display = 'none'})
    if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', confirmDeleteSalesTransaction)
    if (confirmApproveDisapproveSalesBtn) {
    confirmApproveDisapproveSalesBtn.addEventListener('click', () => {
            const isApprove = confirmApproveDisapproveSalesBtn.dataset.action === 'approve';
            confirmSalesModal.style.display = 'flex';
            confirmSalesMessage.textContent = isApprove
            ? 'Are you sure you want to approve this sales filing?'
            : 'Are you sure you want to disapprove this sales filing?';
            approveDisapproveSalesTransaction(isApprove);
        });
    }

    if (approveSalesBtn) {
        approveSalesBtn.addEventListener('click', () => {
            confirmApproveDisapproveSalesBtn.dataset.action = 'approve';
            confirmSalesModal.style.display = 'flex';
        });
    }

    if (disapproveSalesBtn) {
        disapproveSalesBtn.addEventListener('click', () => {
            confirmApproveDisapproveSalesBtn.dataset.action = 'disapprove';
            confirmSalesModal.style.display = 'flex';
        });
    }

    if (closeSuccessModalMessage) closeSuccessModalMessage.addEventListener('click', closeSuccessModal)
    if (cancelApproveDisapproveSalesBtn) cancelApproveDisapproveSalesBtn.addEventListener('click', () => {confirmSalesModal.style.display = 'none'})
    if (closeErrorModalBtn) closeErrorModalBtn.addEventListener('click', closeErrorMessageModal)
    window.addEventListener('click', (e) => {
        if (e.target === salesModal) closeModal();
    });
    
    loadCustomersNameLookup('CustomerId')
    const typeDropdown = document.getElementById('Type');
    if (typeDropdown) {
        typeDropdown.addEventListener('change', () => {
            loadProductLookupByType('Type', 'ProductId', 'UnitPrice', 'Quantity');
        });
    }
    await fetchSales(roles)
}

export async function fetchSales(roles) {
    const tbody = document.getElementById('salesTableBody');
    if (!tbody) {
        showErrorMessageModal('salesTableBody not found — skipping fetch.')
        return;
    }
    const style = document.createElement('style');
    tbody.innerHTML = '';

    const response = await fetch(`${routes.sales}/get_sales`, {
        headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
        }
    });

    const result = await response.json();

    if (!result.data || result.data.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `
            <td colspan="12" style="text-align: center; color: #888;">No Records found.</td>
        `;
        tbody.appendChild(emptyRow);
        return;
    }

    style.textContent = `
        .selected-row {
            background-color: #ff962f !important;
        }
    `;
    const moneyFormatter = new Intl.NumberFormat('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    document.head.appendChild(style);
    result.data.forEach((sa, index) => {
        salesDetailMaps.set(sa.Id, sa)
        const row = document.createElement('tr');
        row.innerHTML = `
            <td style='display: none;'>${sa.Id}</td>
            <td>${sa.ItemName}</td>
            <td>${sa.CustomerName}</td>
            <td style='text-align: center; '>${sa.Type}</td>
            <td style='text-align: center; '>${sa.Category}</td>
            <td style='text-align: end;'>${sa.Quantity}</td>
            <td style='text-align: end;'>${moneyFormatter.format(sa.UnitPrice)}</td>
            <td style='text-align: end;'>${moneyFormatter.format(sa.TotalAmount)}</td>
            <td style='text-align: center;'>${sa.Status}</td>
            <td style='text-align: center;'>${sa.DateCreated}</td>
            ${roles !== 'Viewer' ? `
            <td style='text-align: center;'>
                <button class="editBtnSales">Edit</button>
                <button class="deleteBtnSales">Delete</button>
            </td>` : ''}
        `
        row.addEventListener('click', (e) => {
            const id = sa.Id;
            const data = salesDetailMaps.get(id);

            const isMultiSelect = e.ctrlKey || e.metaKey;

            if (!isMultiSelect) {
                document.querySelectorAll('.selected-row').forEach(r => r.classList.remove('selected-row'));
                selectedRows = []
            }

            if (row.classList.contains('selected-row')) {
                row.classList.remove('selected-row');
                selectedRows = selectedRows.filter(item => item.Id !== id);
            } else {
                row.classList.add('selected-row');
                if (!selectedRows.some(item => item.Id === id)) {
                    selectedRows.push(data);
                }
            }
        });

        if (sa.Status === 'Approved') {
            row.style.color = 'green';
        } else if (sa.Status === 'Disapproved') {
            row.style.color = 'red';
        }

        if (roles !== 'Viewer') {   
            const editSalesTransactionBtn = row.querySelector(".editBtnSales");
            if (editSalesTransactionBtn) editSalesTransactionBtn.addEventListener('click', e => {
                e.stopPropagation();
                salesFormToEdit(sa);
            });

            const deleteSalesTransactionBtn = row.querySelector(".deleteBtnSales");
            if (deleteSalesTransactionBtn) {
                deleteSalesTransactionBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    showDeleteModal(sa)
                })
            }
        }
        tbody.appendChild(row)
    })
    const tfoot = document.getElementById('salesTableFooter');
    tfoot.innerHTML = '';

    const totalRows = result.data.length;
    const totalAmountSum = result.data.reduce((sum, sa) => sum + parseFloat(sa.TotalAmount || 0), 0);

    const grayBg = 'background-color: #f0f0f0;';
    const footerRow = document.createElement('tr');
    footerRow.innerHTML = `
        <td colspan="1" style="${grayBg}; font-weight: bold; text-align: end;">${totalRows}</td>
        <td colspan="4" style="${grayBg}"></td>
        <td style="text-align: end; font-weight: bold; ${grayBg}"></td>
        <td style="text-align: end; font-weight: bold; ${grayBg}">${moneyFormatter.format(totalAmountSum)}</td>
        <td colspan="3" style="${grayBg}"></td>
    `;
    tfoot.appendChild(footerRow);
}

export function salesFormToEdit(sa) {
    isNew = false;
    currentEditId = sa.Id
    document.querySelector('.salesModalTag').textContent = 'Edit Item'
    document.getElementById('salesModal').style.display = 'flex'

    const productTypeSelect = document.getElementById('Type')
    productTypeSelect.value = sa.Type
    productTypeSelect.disabled = true

    const fieldMap = {
        CustomerId: 'CustomerId',
        Type: 'Type',
        ProductId: 'ProductId',
        Quantity: 'CurrentStock',
        OrderQuantity: 'Quantity',
        UnitPrice: 'UnitPrice',
        TotalAmount: 'TotalAmount'
    }

    for (const [elementId, key] of Object.entries(fieldMap)) {
        const el = document.getElementById(elementId);
        if (!el) continue;
        const value = sa[key];
        console.log(value)
        if (el.type === 'checkbox') {
            el.checked = value === true || value === 1 || value === '1' || value === 'Yes' || value === 'yes'
        } else if (el.type === 'date' && value) {
            el.value = new Date(value).toISOString().split('T')[0];
        } else {
            el.value = value ?? '';
        }
    }
}

export function showDeleteModal(sa) {
    salesTransactionToDelete = sa
    const message = document.getElementById('deleteMessage')
    message.textContent = `Are you sure you want to delete sales transaction for "${sa.CustomerName}"?`
    document.getElementById('deleteSalesModal').style.display = 'flex'
}

export function closeDeleteModal() {
    document.getElementById('deleteSalesModal').style.display = 'none'
    salesTransactionToDelete = null
}

export async function confirmDeleteSalesTransaction() {
    if (!salesTransactionToDelete) return;
    const { Id, CustomerName } = salesTransactionToDelete;
    const res = await fetch(`${routes.sales}/delete`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ Id, CustomerName })
    })

    const result = await res.json()
    closeDeleteModal()
    if (result.success) {
        fetchSales()
    } else {
        showErrorMessageModal(result.error_message)
    }
}

export async function saveSalesTransaction(data, onClearFormInputs) {
    console.log(data)
    try {
        const response = await fetch(`${routes.sales}/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok && result.success) {
            if (typeof onClearFormInputs === 'function') onClearFormInputs();
            await fetchSales();
            document.getElementById('salesModal').style.display = 'none';
        } else {
            document.getElementById('salesModal').style.display = 'none';
            showErrorMessageModal(result.error_message)
        }

    } catch (error) {
        document.getElementById('salesModal').style.display = 'none';
        showErrorMessageModal('An unexpected error occurred while saving this sales transaction.' + error)
    }
}

async function approveDisapproveSalesTransaction(isApproved) {
    const status = isApproved ? 'Approved' : 'Disapproved';
    const dataToSend = selectedRows.map(row => ({
        Id: row.Id,
        CustomerId: row.CustomerId,
        ProductId: row.ProductId,
        Quantity: row.Quantity,
        Status: status
    }));

    console.log(dataToSend)
    try {
        const response = await fetch(`${routes.sales}/approve_disapprove`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(dataToSend)
        });

        const result = await response.json();

        if (result.success) {
            const updatedCount = result.updatedCount || 0;
            showSuccessModal(`${updatedCount} item${updatedCount !== 1 ? 's' : ''} ${status.toLowerCase()}`);
            selectedRows = [];
            fetchSales();
            document.getElementById('confirmSalesModal').style.display = 'none';
        } else {
            showErrorMessageModal(result.error_message)
            document.getElementById('confirmSalesModal').style.display = 'none';
        }
    } catch (err) {
        showErrorMessageModal('Network error occurred: ' + err.message)
        document.getElementById('confirmSalesModal').style.display = 'none';
    }
}

// Lookups
async function loadCustomersNameLookup(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;

    dropdown.innerHTML = `<option value="">-- Select Customer --</option>`;

    try {
        const res = await fetch(`${routes.sales}/get_lookup_customers`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await res.json();
        if (!result.success || !Array.isArray(result.data)) {
            console.error(`Failed to load Customer lookup`);
            return;
        }

        result.data.forEach(c => {
            const option = document.createElement('option');
            option.value = c.Id;
            option.textContent = c.CustomerName;
            dropdown.appendChild(option);
        });
    } catch (err) {
        console.error(`Error loading Customer lookup:`, err);
    }
}

async function loadProductLookupByType(typeDropdownId, productDropdownId, priceInputId, stockInputId) {
    const typeDropdown = document.getElementById(typeDropdownId);
    const productDropdown = document.getElementById(productDropdownId);
    const priceInput = document.getElementById(priceInputId);
    const stockInput = document.getElementById(stockInputId);
    const orderQuantityInput = document.getElementById('OrderQuantity');
    const totalAmountInput = document.getElementById('TotalAmount');

    if (!typeDropdown || !productDropdown) return;

    productDropdown.innerHTML = `<option value="">-- Select Product --</option>`;
    priceInput.value = '';
    stockInput.value = '';
    orderQuantityInput.value = '';
    totalAmountInput.value = '';

    const selectedType = typeDropdown.value;
    if (!selectedType) return;

    try {
        const res = await fetch(`${routes.sales}/get_lookup_products?type=${selectedType}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const result = await res.json();
        if (!result.success || !Array.isArray(result.data)) {
            showErrorMessageModal('Failed to load Product lookup')
            return;
        }

        const productMap = new Map();

        result.data.forEach(product => {
            const option = document.createElement('option');
            option.value = product.Id;
            option.textContent = `${product.ItemName} - ${product.ItemCode}`;
            productMap.set(product.Id.toString(), product);
            productDropdown.appendChild(option);
        });

        productDropdown.addEventListener('change', () => {
            const selectedProduct = productMap.get(productDropdown.value);
            if (selectedProduct) {
                priceInput.value = selectedProduct.UnitPrice || 0;
                stockInput.value = selectedProduct.CurrentStock || 0;
                orderQuantityInput.max = (selectedProduct.CurrentStock || 0).toString();
                orderQuantityInput.value = 1;
                calculateTotal();
            } else {
                priceInput.value = '';
                stockInput.value = '';
                orderQuantityInput.value = '';
                totalAmountInput.value = '';
            }
        });

        orderQuantityInput.addEventListener('input', calculateTotal);
        priceInput.addEventListener('input', calculateTotal);

        function calculateTotal() {
            const qty = parseInt(orderQuantityInput.value || '0', 10);
            const price = parseFloat(priceInput.value || '0');

            if (isNaN(qty) || isNaN(price)) {
                totalAmountInput.value = '';
                return;
            }

            const total = qty * price;
            totalAmountInput.value = total.toFixed(2);
        }
    } catch (err) {
        showErrorMessageModal(`Error loading Product lookup:`, err)
    }
}

// Disable buttons if roles are for viewer 
async function handleButtonsDependsOnRole(roles) {
    const addSalesBtn = document.querySelector('.addSalesBtn');
    const salesActionsColumn = document.getElementById('salesActionsColumn')
    if (roles === 'Viewer') {
        addSalesBtn.style.display = 'none'
        salesActionsColumn.style.display = 'none'
    }
}

function showSuccessModal(message) {
    document.getElementById('successModalMessage').textContent = message;
    document.getElementById('successModal').style.display = 'flex';
}

function closeSuccessModal() {
    document.getElementById('successModal').style.display = 'none';
}

function showErrorMessageModal(message) {
    document.getElementById('errorModalMessage').textContent = message;
    document.getElementById('errorModal').style.display = 'flex';
}

function closeErrorMessageModal() {
    document.getElementById('errorModal').style.display = 'none';
}
