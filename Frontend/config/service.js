const token = localStorage.getItem('token');
let isNew = false
let currentEditId = null
let serviceTransactionToDelete = null;

export async function serviceModalFormEvent(roles) {
    handleButtonsDependsOnRole(roles)
    const addServiceBtn = document.querySelector('.addSalesBtn');
    const cancelServiceBtn = document.getElementById('cancelServiceBtn');
    const serviceModal = document.getElementById('serviceModal');
    const closeErrorModalBtn = document.getElementById('closeErrorModalBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const serviceTypeSelct = document.getElementById('serviceType');
    const serviceForm = document.getElementById('serviceForm')
    const closeSuccessModalMessage = document.getElementById('closeSuccessModalMessage');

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

    const clearServiceFormInput = () => {
        clearInputs(serviceForm)
    };

    const closeModal = () => {
        serviceModal.style.display = 'none';
        document.querySelector('.serviceModalTag').textContent = 'Add New';
        clearServiceFormInput();
    }

    const getValue = id => document.getElementById(id)?.value || '';

    const collectFormData = () => {
        const type = getValue('serviceType');

        let formData = {
            CustomerId: getValue('serviceCustomerId'),
            Type: type,
            ProductId: getValue('serviceProductId'),
            PromoPrice: getValue('servicePromoPrice')
        };

        if (!isNew && currentEditId !== null) {
            formData.Id = currentEditId;
        }
        return formData;
    };

    if (addServiceBtn) addServiceBtn.addEventListener('click', () => {
        serviceModal.style.display = 'flex';
        isNew = true;
        currentEditId = null;
        serviceTypeSelct.disabled = false
    });
    if (cancelServiceBtn) cancelServiceBtn.addEventListener('click', () => (closeModal()))
    if (serviceModal) serviceModal.addEventListener('submit', e => (e.preventDefault(), saveServicesTransaction(collectFormData(), clearServiceFormInput())));
    if (closeErrorModalBtn) closeErrorModalBtn.addEventListener('click', closeErrorMessageModal)
    if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', () => {document.getElementById('deleteServiceModal').style.display = 'none'})
    if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', confirmDeleteServiceTransaction)
    if (closeSuccessModalMessage) closeSuccessModalMessage.addEventListener('click', closeSuccessModal)
    loadCustomersNameLookup('serviceCustomerId')
    loadServicesLookup('serviceProductId')
    await fetchServices(roles)
}

export async function fetchServices(roles) {
    const tbody = document.getElementById('serviceTableBody');
    if (!tbody) {
        showErrorMessageModal('serviceTableBody not found — skipping fetch.');
        return;
    }

    tbody.innerHTML = '';

    try {
        const response = await fetch(`${routes.service}/get_services`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await response.json();
        if(!result.success) {
            showErrorMessageModal(result.error_message)
        }
        if (!result.success || !result.data || result.data.length === 0) {
            const emptyRow = document.createElement('tr');
            emptyRow.innerHTML = `
                <td colspan="7" style="text-align: center; color: #888;">No records found.</td>
            `;
            tbody.appendChild(emptyRow);
            return;
        }

        const moneyFormatter = new Intl.NumberFormat('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        result.data.forEach((ss) => {
            const row = document.createElement('tr');

            row.innerHTML = `
                <td style='display: none;'>${ss.Id}</td>
                <td style='border: 1px solid #ddd;'>${ss.CustomerName}</td>
                <td style='border: 1px solid #ddd;'>${ss.PackageName || 'N/A'}</td>
                <td style='border: 1px solid #ddd; text-align: center;'>${ss.Type}</td>
                <td style='border: 1px solid #ddd;'>${ss.Category || 'N/A'}</td>
                <td style='border: 1px solid #ddd; text-align: right;'>${moneyFormatter.format(ss.PromoPrice || 0)}</td>
                ${roles !== 'Viewer' ? `
                    <td style='border: 1px solid #ddd; text-align: center;'>
                        <button class="editBtnSales">Edit</button>
                        <button class="deleteBtnSales">Delete</button>
                    </td>
                ` : ''}
            `;

            if (roles !== 'Viewer') {
                const editSalesTransactionBtn = row.querySelector(".editBtnSales");
                if (editSalesTransactionBtn) editSalesTransactionBtn.addEventListener('click', e => {
                    e.stopPropagation();
                    serviceFormToEdit(ss);
                });

                const deleteServiceTransactionBtn = row.querySelector(".deleteBtnSales");
                if (deleteServiceTransactionBtn) {
                    deleteServiceTransactionBtn.addEventListener('click', e => {
                        e.stopPropagation();
                        showDeleteModal(ss);
                    });
                }
            }

            tbody.appendChild(row);
        });

    } catch (error) {
        showErrorMessageModal(`Error loading service data: ${error.message}`);
    }
}

export function serviceFormToEdit(ss) {
    isNew = false;
    currentEditId = ss.Id
    document.querySelector('.serviceModalTag').textContent = 'Edit Item'
    document.getElementById('serviceModal').style.display = 'flex'

    const serviceTypeToSelect = document.getElementById('serviceType')
    serviceTypeToSelect.value = ss.Type
    serviceTypeToSelect.disabled = true

    const fieldMap = {
        serviceCustomerId: 'CustomerId',
        serviceProductId: 'ProductId',
        serviceType: 'Type',
        servicePromoPrice: 'PromoPrice',
    }

    for (const [elementId, key] of Object.entries(fieldMap)) {
        const el = document.getElementById(elementId);
        if (!el) continue;
        const value = ss[key];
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

async function saveServicesTransaction(ss, onClearFormInputs) {
    try {
        const response = await fetch(`${routes.service}/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(ss)
        });

        const result = await response.json();
        if (result.success) {
            if (typeof onClearFormInputs === 'function') onClearFormInputs();
            await fetchServices()
            showSuccessModal('Service transaction saved successfully.')
            document.getElementById('serviceModal').style.display = 'none'
        } else {
            document.getElementById('serviceModal').style.display = 'none'
            showErrorMessageModal("Failed to save: " + result.error_message)
        }
    } catch (error) {
        document.getElementById('serviceModal').style.display = 'none'
        showErrorMessageModal("Error occurred while saving: " + error.message)
    }
}

export function showDeleteModal(ss) {
    serviceTransactionToDelete = ss
    const message = document.getElementById('deleteMessage')
    message.textContent = `Are you sure you want to delete sales transaction for "${ss.CustomerName}"?`
    document.getElementById('deleteServiceModal').style.display = 'flex'
}

export function closeDeleteModal() {
    document.getElementById('deleteServiceModal').style.display = 'none'
    serviceTransactionToDelete = null
}

export async function confirmDeleteServiceTransaction() {
    if (!serviceTransactionToDelete) return;
    const { Id, CustomerName } = serviceTransactionToDelete;
    const res = await fetch(`${routes.service}/delete`, {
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
        fetchServices()
    } else {
        showErrorMessageModal(result.error_message)
    }
}

// Lookups
async function loadCustomersNameLookup(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;

    dropdown.innerHTML = `<option value="">-- Select Customer --</option>`;

    try {
        const res = await fetch(`${routes.service}/get_lookup_customers`, {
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

async function loadServicesLookup(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    const promoInput = document.getElementById('servicePromoPrice');
    if (!dropdown || !promoInput) return;

    // Clear existing options
    dropdown.innerHTML = `<option value="">-- Select Services --</option>`;

    try {
        const res = await fetch(`${routes.service}/get_lookup_services`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await res.json();
        if (!result.success || !Array.isArray(result.data)) {
            console.error(`Failed to load Services lookup`);
            return;
        }

        // Store promo prices keyed by ProductId
        const serviceMap = new Map();

        result.data.forEach(c => {
            const option = document.createElement('option');
            option.value = c.Id;
            option.textContent = c.PackageName;
            dropdown.appendChild(option);

            // Store the promo price for this service ID
            serviceMap.set(String(c.Id), parseFloat(c.PromoPrice));
        });

        // Bind change event to autofill promo price
        dropdown.addEventListener('change', () => {
            const selectedId = dropdown.value;
            const promoPrice = serviceMap.get(selectedId) || 0;
            promoInput.value = promoPrice.toFixed(2);
        });

    } catch (err) {
        console.error(`Error loading Services lookup:`, err);
    }
}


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
