const token = localStorage.getItem('token');
let isNew = false
let currentEditId = null
let categoriesToDelete = null;

export async function categoryModalFormEvent(roles) {
    handleButtonsDependsOnRole(roles)
    const categoryModal = document.getElementById('categoryModal')
    const openButton = document.querySelector('.addCategoryBtn')
    const closeButton = document.querySelector('.closeCategoryModalBtn')
    const categoryFields = document.getElementById('categoryForm')
    const goodsCheckbox = document.getElementById('IsGoods');
    const serviceCheckbox = document.getElementById('IsService');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const closeErrorModalBtn = document.getElementById('closeErrorModalBtn');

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

    const clearCategoryFormInputs = () => {
        clearInputs(categoryFields)
    };

    const closeModal = () => {
        categoryModal.style.display = 'none';
        document.querySelector('.categoryModalTag').textContent = 'Add New Category';
        clearCategoryFormInputs();
    }

    const getValue = id => document.getElementById(id)?.value || '';
    const getChecked = id => document.getElementById(id)?.checked || false;

    const collectFormData = () => {
        const formData = {
            Code: getValue('categoryCode'),
            Name: getValue('categoryName'),
            IsProductGoods: getChecked('IsGoods'),
            IsProductService: getChecked('IsService'),
            Active: getChecked('IsActive') ,
            isNew: isNew
        };

        if (!isNew && currentEditId !== null) {
            formData.Id = currentEditId;
        }

        return formData;
    };

    if (openButton) openButton.addEventListener('click', () => (categoryModal.style.display = 'flex', isNew = true, currentEditId = null));
    if (closeButton) closeButton.addEventListener('click', closeModal)
    if (categoryFields) categoryFields.addEventListener('submit', e => (e.preventDefault(), saveCategories(collectFormData()), clearCategoryFormInputs()));
    if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', confirmDeleteCategory)
    if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    if (closeErrorModalBtn) closeErrorModalBtn.addEventListener('click', closeErrorMessageModal);
    window.addEventListener('click', (e) => {
        if (e.target === categoryModal) closeModal();
    });
    
    [goodsCheckbox, serviceCheckbox].forEach((checkbox, _, arr) => {
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) {
                arr.forEach(cb => {
                    if (cb !== checkbox) cb.checked = false;
                });
            }
        });
    });

    await fetchCategories(roles)
}

export async function fetchCategories(roles) {
    const closeErrorModalBtn = document.getElementById('closeErrorModalBtn');
    const tbody = document.getElementById('categoryTableBody');
    if (!tbody) {
        showErrorMessageModal('categoryTableBody not found — skipping fetch.')
        return;
    }

    tbody.innerHTML = '';

    try {
        const response = await fetch(`${routes.categories}/get_categories`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            let message = 'Something went wrong.';
            if (response.status === 401) {
                message = 'Unauthorized: Invalid or missing token.';
            } else if (response.status === 403) {
                message = 'Session timed out. Please login again.';

                showErrorMessageModal(message);
                if (closeErrorModalBtn) {
                    const newBtn = closeErrorModalBtn.cloneNode(true);
                    closeErrorModalBtn.parentNode.replaceChild(newBtn, closeErrorModalBtn);

                    newBtn.addEventListener('click', () => {
                        closeErrorMessageModal();
                        window.location.href = '../view/login.html';
                    });
                }
                return;
            }
            try {
                const errorResult = await response.json();
                if (errorResult?.error_message) {
                    message = errorResult.error_message;
                }
            } catch (jsonError) {
                message += ` (${response.statusText})`;
            }

            showErrorMessageModal(message);
            return;
        }

        const result = await response.json();

        if (!result.data || result.data.length === 0) {
            const emptyRow = document.createElement('tr');
            emptyRow.innerHTML = `
                <td colspan="8" style="text-align: center; color: #888;">No Records found.</td>
            `;
            tbody.appendChild(emptyRow);
            return;
        }

        result.data.forEach((ctg, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${ctg.Id}</td>
                <td>${ctg.Code}</td>
                <td>${ctg.Name}</td>
                <td style='text-align: center;'>${ctg.ProductType}</td>
                <td style='text-align: center;'>${ctg.Active}</td>
                ${roles !== 'Viewer' ? `
                <td style='text-align: center;'>
                    <button class="editBtnCategory">Edit</button>
                    <button class="deleteBtnCategory">Delete</button>
                </td>` : ''}
            `;
            if (roles !== 'Viewer') {
                const editBtn = row.querySelector(".editBtnCategory");
                if (editBtn) editBtn.addEventListener('click', e => {
                    e.stopPropagation();
                    categoryFormToEdit(ctg);
                });

                const deleteBtn = row.querySelector(".deleteBtnCategory");
                if (deleteBtn) deleteBtn.addEventListener('click', e => {
                    e.stopPropagation();
                    showDeleteModal(ctg);
                });
            }
            tbody.appendChild(row);
        });
    } catch (error) {
        showErrorMessageModal(`Network error: ${error.message}`);
    }
}

export function categoryFormToEdit(ctg) {
    isNew = false;
    currentEditId = ctg.Id
    document.querySelector('.categoryModalTag').textContent = 'Edit Item'
    document.getElementById('categoryModal').style.display = 'flex'

    const fieldMap = {
        categoryCode: 'Code',
        categoryName: 'Name',
        IsGoods: 'IsProductGoods',
        IsService: 'IsProductService',
        IsActive: 'Active'
    }

    for (const [elementId, key] of Object.entries(fieldMap)) {
        const el = document.getElementById(elementId);
        if (!el) continue;
        const value = ctg[key];
        
        if (el.type === 'checkbox') {
            el.checked = value === true || value === 1 || value === '1' || value === 'Yes' || value === 'yes'
        } else if (el.type === 'date' && value) {
            el.value = new Date(value).toISOString().split('T')[0];
        } else {
            el.value = value ?? '';
        }
    }
}

export async function saveCategories(data, onClearFormInputs) {
    data.isNew = isNew;
    try {
        const response = await fetch(`${routes.categories}/save_categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok && result.success) {
            await fetchCategories();
            if (typeof onClearFormInputs === 'function') onClearFormInputs();
            document.getElementById('categoryModal').style.display = 'none';
        } else {
            showErrorMessageModal(result.error_message)
            document.getElementById('categoryModal').style.display = 'none';
        }

    } catch (error) {
        alert('An unexpected error occurred while saving the category.');
    }
}

export function showDeleteModal(ctg) {
    categoriesToDelete = ctg
    const message = document.getElementById('deleteMessage')
    message.textContent = `Are you sure you want to delete category "${ctg.Code}"?`
    document.getElementById('deleteCategoryModal').style.display = 'flex'
}

export function closeDeleteModal() {
    document.getElementById('deleteCategoryModal').style.display = 'none'
    categoriesToDelete = null
}

export async function confirmDeleteCategory() {
    if (!categoriesToDelete) return;

    const { Id, Code } = categoriesToDelete;
    const res = await fetch(`${routes.categories}/delete`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ Id, Code })
    })

    const result = await res.json()
    closeDeleteModal()
    if (result.success) {
        fetchCategories()
    } else {
        showErrorMessageModal(result.error_message)
    }
}

async function handleButtonsDependsOnRole(roles) {
    const openButton = document.querySelector('.addCategoryBtn')
    const categoriesActionsColumn = document.getElementById('categoriesActionsColumn')
    if (roles === 'Viewer') {
        openButton.style.display = 'none'
        categoriesActionsColumn.style.display = 'none'
    }
}

export function showErrorMessageModal(message) {
    document.getElementById('errorModalMessage').textContent = message;
    document.getElementById('errorModal').style.display = 'flex';
}

export function closeErrorMessageModal() {
    document.getElementById('errorModal').style.display = 'none';
}