const token = localStorage.getItem('token');
let isNew = false
let productsToDelete = null;

export async function productModalFormButtonEvents(roles) {
    handleButtonsDependsOnRole(roles)
    const modal = document.getElementById('products-itemModal');
    const openButton = document.querySelector('.products-btn-primary');
    const cancelButton = document.querySelector('.products-btn-cancel');
    const saveButton = document.getElementById('btnSaveProducts');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const productTypeSelect = document.getElementById('ProductType');
    const goodsFields = document.getElementById('GoodsFields');
    const serviceField = document.getElementById('ServiceField');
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
        });
    };

    const clearProductFormInputs = () => {
        clearInputs(goodsFields);
        clearInputs(serviceField);
    };

    const toggleFields = () => {
        const isService = productTypeSelect.value === 'Service';
        goodsFields.style.display = isService ? 'none' : 'block';
        serviceField.style.display = isService ? 'block' : 'none';

        if (isService) clearInputs(goodsFields);
        else clearInputs(serviceField);
    };

    const closeModal = () => {
        modal.style.display = 'none';
        document.getElementById('modalTag').textContent = 'Add Item';
        clearProductFormInputs();
        toggleFields();
    };

    const getValue = id => document.getElementById(id)?.value || '';
    const getChecked = id => document.getElementById(id)?.checked || false;

    const collectFormData = () => {
        const type = getValue('ProductType')
        const isEditing = !isNew
        const productId = getValue('ProductId')

        const commonFields = {
            ProductType: type,
            ...(isEditing && { Id: productId })
        };
        
        if (type === 'Service') {
            return {
                ...commonFields,
                ProductType: 'Service',
                PackageName: getValue('PackageName'),
                PackageCode: getValue('PackageCode'),
                Category: getValue('ServiceCategory'),
                PromoPrice: getValue('PromoPrice'),
                Description: getValue('ServiceDescription'),
                Tags: getValue('TagsId'),
                HandledBy: getValue('HandledBy'),
                ValidityPeriod: getValue('ValidityPeriod'),
                PromoType: getValue('PromoType')
            };
        } else {
            return {
                ...commonFields,
                ProductType: 'Goods',
                ItemName: getValue('ItemName'),
                ItemCode: getValue('ItemCode'),
                UnitOfMeasure: getValue('UnitOfMeasure'),
                Category: getValue('GoodsCategory'),
                IsReturnableItem: getChecked('IsReturnableItem'),
                Manufacturer: getValue('Manufacturer'),
                Description: getValue('GoodsDescription'),
                IsDamagedItem: getChecked('IsDamagedItem'),
                UnitPrice: getValue('UnitPrice'),
                OpeningStock: getValue('OpeningStock'),
                CurrentStock: getValue('CurrentStock'),
                Dimensions: getValue('Dimensions'),
                Weight: getValue('Weight'),
                Color: getValue('Color'),
                ExpirationDate: getValue('ExpirationDate'),
                StockIn: getValue('StockIn'),
                StockOut: getValue('StockOut'),
                ReorderLevel: getValue('ReorderLevel')
            };
        }
    };

    if (modal) modal.style.display = 'none';
    if (openButton) openButton.addEventListener('click', () => {
        modal.style.display = 'flex';
        productTypeSelect.disabled = false;
        isNew = true;
    });
    if (cancelButton) cancelButton.addEventListener('click', closeModal);
    if (productTypeSelect) productTypeSelect.addEventListener('change', toggleFields);
    if (saveButton) saveButton.addEventListener('click', () => saveProducts(collectFormData(), clearProductFormInputs));
    if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', confirmDeleteProduct);
    if (closeErrorModalBtn) closeErrorModalBtn.addEventListener('click', closeErrorMessageModal)

    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    loadCategoriesByType('GoodsCategory', 'Goods');
    loadCategoriesByType('ServiceCategory', 'Service');
    toggleFields();
    await fetchProducts(roles)
}

export async function fetchProducts(roles) {
    const tbody = document.getElementById('productTableBody');
    if (!tbody) {
        console.warn('productTableBody not found — skipping fetch.');
        return;
    }

    tbody.innerHTML = '';

    const token = localStorage.getItem('token');
    const response = await fetch(`${routes.products}/get_products`, {
        headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
        }
    });

    const result = await response.json();

    if (!result.data || result.data.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `
            <td colspan="8" style="text-align: center; color: #888;">No Records found.</td>
        `;
        tbody.appendChild(emptyRow);
        return;
    }

    result.data.forEach((p, index) => {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${p.Id}</td>
            <td>${p.ProductType}</td>
            <td>${p.ItemCode}</td>
            <td>${p.ItemName}</td>
            <td>${p.Category}</td>
            <td>${p.UnitPrice}</td>
            <td>${p.Description}</td>
            ${roles !== 'Viewer' ? `
            <td style='text-align: center;'>
                <button class="editBtnProduct">Edit</button>
                <button class="deleteBtnProduct">Delete</button>
            </td>` : ''}
        `
        if (roles !== 'Viewer') {
            const editProductBtn = row.querySelector(".editBtnProduct");
            if (editProductBtn) {
                editProductBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const product = Object.entries(p)
                        .filter(([key, value]) => value !== null && value !== undefined)
                        .reduce((acc, [key, value]) => {
                            acc[key] = value;
                            return acc;
                        }, {});
                    productFormEdit(product)
                })
            }

            const deleteProductBtn = row.querySelector(".deleteBtnProduct");
            if (deleteProductBtn) {
                deleteProductBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    showDeleteModal(p)
                });
            }
        }

        tbody.appendChild(row)
    })
}

export function productFormEdit(product) {
    isNew = false;
    document.getElementById('modalTag').textContent = 'Edit Item'
    document.getElementById('products-itemModal').style.display = 'flex'
    document.getElementById('ProductId').value = product.Id;

    const productTypeSelect = document.getElementById('ProductType')
    productTypeSelect.value = product.ProductType
    productTypeSelect.disabled = true

    const goodsSection = document.getElementById('GoodsFields')
    const serviceSection = document.getElementById('ServiceField')

    if (product.ProductType === 'Service') {
        goodsSection.style.display = 'none'
        serviceSection.style.display = 'block'
    } else {
        goodsSection.style.display = 'block'
        serviceSection.style.display = 'none'
    }
    
    // Field mapping
    const fieldMap = product.ProductType === 'Service'
        ? {
            PackageName: 'PackageName',
            PackageCode: 'PackageCode',
            ServiceCategory: 'Category',
            PromoPrice: 'PromoPrice',
            ServiceDescription: 'Description',
            TagsId: 'Tags',
            HandledBy: 'HandledBy',
            ValidityPeriod: 'ValidityPeriod',
            PromoType: 'PromoType'
        }
        : {
            ItemName: 'ItemName',
            ItemCode: 'ItemCode',
            UnitOfMeasure: 'UnitOfMeasure',
            GoodsCategory: 'Category',
            IsReturnableItem: 'IsReturnableItem',
            Manufacturer: 'Manufacturer',
            GoodsDescription: 'Description',
            IsDamagedItem: 'IsDamagedItem',
            UnitPrice: 'UnitPrice',
            OpeningStock: 'OpeningStock',
            CurrentStock: 'CurrentStock',
            Dimensions: 'Dimensions',
            Weight: 'Weight',
            Color: 'Color',
            ExpirationDate: 'ExpirationDate',
            StockIn: 'StockIn',
            StockOut: 'StockOut',
            ReorderLevel: 'ReorderLevel'
        };

    for (const [elementId, productKey] of Object.entries(fieldMap)) {
        const el = document.getElementById(elementId);
        if (!el) continue;
        const value = product[productKey];

        if (el.type === 'checkbox') {
            el.checked = !!value;
        } else if (el.type === 'date' && value) {
            el.value = new Date(value).toISOString().split('T')[0];
        } else {
            el.value = value ?? '';
        }
    }
}

export function showDeleteModal(product) {
    productsToDelete = product
    const message = document.getElementById('deleteMessage')
    message.textContent = `Are you sure you want to delete product "${product.ItemCode}"?`
    document.getElementById('deleteProductModal').style.display = 'flex'
}

export function closeDeleteModal() {
    document.getElementById('deleteProductModal').style.display = 'none'
    productsToDelete = null
}

export async function confirmDeleteProduct() {
    if (!productsToDelete) return;

    try {
        const { Id, ItemCode, ProductType } = productsToDelete;
        const res = await fetch(`${routes.products}/delete`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ Id, ItemCode, ProductType })
        })

        const result = await res.json()
        closeDeleteModal()
        if (result.success) {
            fetchProducts(window.currentUserRole)
        } else {
            showErrorMessageModal(result.error_message)
        }
    }
    catch (error) {
        closeDeleteModal()
        showErrorMessageModal(error)
    }
}

async function saveProducts(data, onClearFormInputs) {
    if (!validateField()) return
    data.isNew = isNew
    try {
        const response = await fetch(`${routes.products}/save_products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            await fetchProducts();
            if (typeof onClearFormInputs === 'function') onClearFormInputs();
            document.getElementById('products-itemModal').style.display = 'none';
        }
        else {
            showErrorMessageModal(result.error_message)
            document.getElementById('products-itemModal').style.display = 'none';
        }
    } catch (error) {
        showErrorMessageModal(error)
        document.getElementById('products-itemModal').style.display = 'none';
    }
}

function validateField () {
    const productType = document.getElementById('ProductType').value
    const itemName = document.getElementById('ItemName').value.trim()
    const itemCode = document.getElementById('ItemCode').value.trim()
    const unitPrice = document.getElementById('UnitPrice').value.trim()
    const packageName = document.getElementById('PackageName').value.trim()
    const packageCode = document.getElementById('PackageCode').value.trim()

    if (productType === 'Goods') {
        if (!itemName || !itemCode || !unitPrice) {
            showErrorMessageModal('Please fill in Item Name, Item Code, and Unit Price for Product Goods Tyoe.');
            document.getElementById('products-itemModal').style.display = 'none';
            return false;
        }
    }
    if (productType === 'Service') {
        if (!packageName || !packageCode) {
            showErrorMessageModal('Please fill in Package Name, Package Code for Product Service type.');
            document.getElementById('products-itemModal').style.display = 'none';
            return false;
        }
    }
    return true
}

// Lookups
async function loadCategoriesByType(dropdownId, type) {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;

    dropdown.innerHTML = `<option value="">-- Select ${type} Category --</option>`;

    try {
        const res = await fetch(`${routes.products}/get_lookup_categories?type=${type}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await res.json();
        if (!result.success || !Array.isArray(result.data)) {
            console.error(`Failed to load ${type} categories`);
            return;
        }

        result.data.forEach(category => {
            const option = document.createElement('option');
            option.value = category.Name;
            option.textContent = category.Name;
            dropdown.appendChild(option);
        });
    } catch (err) {
        console.error(`Error loading ${type} categories:`, err);
    }
}

// Disable buttons if roles are for viewer 
async function handleButtonsDependsOnRole(roles) {
    const openButton = document.querySelector('.products-btn-primary');
    const productsActionsColumn = document.getElementById('productsActionsColumn')
    if (roles === 'Viewer') {
        openButton.style.display = 'none'
        productsActionsColumn.style.display = 'none'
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