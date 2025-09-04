
import {loadDashboardData} from './config/dashboard.js'
import {openCustomerModal, closeCustomerModal, saveCustomer, closeDeleteModal, 
        confirmDeleteCustomer, fetchCustomers, reloadCustomerTable, resetSelection, 
        importCustomerFile, exportCustomerTableToXLSX, customerEventHandler} from './config/customer.js'
import {productModalFormButtonEvents} from './config/products.js'
import {parseJwt} from './config/auth_helper.js'
import {dropDownmenu} from './config/header.js'
import {enableColumnToggle, paginateTable} from './config/table_helper.js'
import {categoryModalFormEvent} from './config/category.js'
import {salesModalFormEvent} from './config/sales.js'
import {serviceModalFormEvent} from './config/service.js'
import {registeredUserFormEvent, showErrorMessageModal, closeErrorMessageModal} from './config/security_users.js'

const   token   = localStorage.getItem('token'),
        d       = token ? parseJwt(token) : null,
        payload = parseJwt(token);

const closeErrorModalBtn = document.getElementById('closeErrorModalBtn');
if (closeErrorModalBtn) {
    closeErrorModalBtn.addEventListener('click', () => {
        closeErrorMessageModal();
        window.location.href = './view/login.html';
    });
}

if (!token) {
    showErrorMessageModal('Session expired or invalid. Please log in again.');
} else if (payload && payload.exp) {
    const currentTime = Math.floor(Date.now() / 1000);
    const secondsLeft = payload.exp - currentTime;

    if (secondsLeft <= 0) {
        localStorage.removeItem('token');
        showErrorMessageModal('Session expired. Please log in again.');
    }
}

document.getElementById('logoutMenu').addEventListener('click', () => {
    localStorage.removeItem('token')
    window.location.href = './view/login.html'
})

let roles = d.role

const loadCustomers = async () => {
    customerEventHandler()
    document.getElementById('btnNewCustomer').addEventListener('click', openCustomerModal)
    document.getElementById('btnCloseModal').addEventListener('click', closeCustomerModal)
    document.getElementById('btnCancelModal').addEventListener('click', closeCustomerModal)
    document.getElementById('closeDeleteModal').addEventListener('click', closeDeleteModal)
    document.getElementById('cancelDeleteBtn').addEventListener('click', closeDeleteModal)
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDeleteCustomer)
    document.getElementById('customerForm').addEventListener('submit', saveCustomer)
    document.getElementById('btnRefresh').addEventListener('click', reloadCustomerTable)
    document.getElementById('btnExportCustomer').addEventListener('click', exportCustomerTableToXLSX);
    const importBtn = document.getElementById('btnImportCustomer');
    const importInput = document.getElementById('importCustomerFile');

    if (importBtn && importInput) {
        importBtn.addEventListener('click', () => {
            importInput.value = '';
            importInput.click();
        });
        importInput.addEventListener('change', importCustomerFile);
    }
    resetSelection()
    window.currentUserRole = d.role;
    await fetchCustomers(window.currentUserRole)
}

const loadProducts = async () => {
    await productModalFormButtonEvents(roles)
}

const loadSales = async () => {
    await salesModalFormEvent(roles)
}

const loadService = async () => {
    await serviceModalFormEvent(roles)
}

const loadCategories = async () => {
    await categoryModalFormEvent(roles)
}

const loadSecurityUsers = async () => {
    await registeredUserFormEvent()
}



document.addEventListener('DOMContentLoaded', () => {
    const   mainContent = document.getElementById('main-content'),
            navLinks = document.querySelectorAll('[data-view]'),
            navContainer = document.getElementById('navContainer'),
            securityNav = document.querySelector('.security-nav'),
            viewCache = {};

    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            const parent = toggle.closest('.dropdown');
            parent.classList.toggle('open');
        });
    });

    let currentView = ''

    if (d) {
        document.getElementById('headerUserName').textContent = d.username   || 'User';
        document.getElementById('headerUserRole').textContent = d.role || 'User';
        document.getElementById('toggleDropDown').addEventListener('click', dropDownmenu)
    }

    if (d.role === 'Admin') {
        navContainer.style.display = 'block';
    } 
    else {
        if (securityNav) {
            securityNav.style.display = 'none';
        }
        navContainer.style.display = 'block';
    }
    loadDashboardData()
    
    navLinks.forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();

            const targetView = link.getAttribute('data-view');
            if (currentView === targetView) return;

            currentView = targetView;
            showLoading()
            try {
                if (currentView === 'dashboard') {
                    await loadView(currentView);
                } else {
                    await loadView(currentView);
                    if (currentView.includes('dashboard.html')) {
                        loadDashboardData()
                    }
                    if (currentView.includes('customer.html')) {
                        await loadCustomers()
                        const customerToolbarContainer = document.getElementById('customerToolbarContainer')
                        const customerActionsColumn = document.getElementById('customerActionsColumn')
                        if (d.role === 'Admin' || d.role === 'Encoder') {
                            customerToolbarContainer.style.display = 'block'
                            customerActionsColumn.style.display = 'block'
                            document.getElementById('btnNewCustomer').style.display = 'inline-block'
                            document.getElementById('btnRefresh').style.display = 'inline-block'
                            document.getElementById('btnImportCustomer').style.display = 'inline-block'
                            document.getElementById('btnExportCustomer').style.display = 'inline-block'
                            document.getElementById('btnDeleteSelected').style.display = 'inline-block'
                        } else if (d.role === 'Viewer') {
                            customerToolbarContainer.style.display = 'block'
                            customerActionsColumn.style.display = 'none'
                            document.getElementById('btnNewCustomer').style.display = 'none'
                            document.getElementById('btnRefresh').style.display = 'inline-block'
                            document.getElementById('btnImportCustomer').style.display = 'none'
                            document.getElementById('btnExportCustomer').style.display = 'none'
                            document.getElementById('btnDeleteSelected').style.display = 'none'
                        }
                        enableColumnToggle('customerTable', 'columnToggleMenu', [
                            'First Name',
                            'Middle Name',
                            'Last Name',
                            'Address'
                        ])
                    }

                    if (currentView.includes('products.html')) {
                        await loadProducts();
                    }

                    if (currentView.includes('categories.html')) {
                        await loadCategories();
                    }

                    if (currentView.includes('sales.html')) {
                        await loadSales()
                    }

                    if (currentView.includes('service.html')) {
                        await loadService()
                    }

                    if (currentView.includes('security_users.html')) {
                        await loadSecurityUsers()
                    }
                }
            }
            catch(e) {
                console.log("View load Error", e.message)
            }
            finally {
                hideLoading();
            }
        })
    })

    async function loadView(view) {
        try {
            if (viewCache[view]) {
                mainContent.innerHTML = viewCache[view];
            } else {
                const res = await fetch(view);
                const html = await res.text();
                viewCache[view] = html;
                mainContent.innerHTML = html;
            }
        } catch (err) {
            mainContent.innerHTML = `<p style="color:red;">Error loading ${view}</p>`;
        }
    }

    currentView = './view/dashboard.html';
    loadView(currentView);
});


function showLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'flex';
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'none';
}