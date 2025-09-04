const token = localStorage.getItem('token');
let isNew = false
let usersToDelete = null;
let currentEditId = null

export async function registeredUserFormEvent() {
    const securityUserForm = document.getElementById('securityUserForm');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const editSecurityUserForm = document.getElementById('editSecurityUserForm');
    const cancelUserEditBtn = document.getElementById('cancelUserEditBtn');
    const closeSuccessModalMessage = document.getElementById('closeSuccessModalMessage');
    const closeErrorModalBtn = document.getElementById('closeErrorModalBtn')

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

    const clearUserFormInputs = () => {
        clearInputs(securityUserForm)
    };

    const getValue = id => document.getElementById(id)?.value || '';
    const getChecked = id => document.getElementById(id)?.checked || false;

    const collectFormData = () => {
        const formData = {
            UserName: getValue('UserName'),
            Password: getValue('Password'),
            FirstName: getValue('FirstName'),
            MiddleName: getValue('MiddleName'),
            LastName: getValue('LastName'),
            EmailAddress: getValue('EmailAddress'),
            Role: getValue('Role'),
            Active: getChecked('Active')
        };

        return formData;
    };

    const collectEditFormData = () => {
        const formData = {
            UserName: getValue('EditUsername'),
            Password: getValue('EditPassword'),
            FirstName: getValue('EditFirstname'),
            MiddleName: getValue('EditMiddlename'),
            LastName: getValue('EditLastname'),
            EmailAddress: getValue('EditEmailaddress'),
            Role: getValue('EditRole'),
            Active: getChecked('EditIsActive'),
            isNew: false,
            Id: currentEditId
        };
        // For editing only
        if (!isNew && currentEditId !== null) {
            formData.Id = currentEditId;

            // Prevent overwriting password if left blank
            if (!formData.Password) {
                delete formData.Password;
            }
        }
        return formData;
    };

    if (securityUserForm) {
        securityUserForm.addEventListener('submit', e => {
            e.preventDefault();
            isNew = true;
            saveSecurityUsers(collectFormData());
            clearUserFormInputs()
        });
    }

    if (editSecurityUserForm) {
        editSecurityUserForm.addEventListener('submit', e => {
            e.preventDefault();
            isNew = false;
            saveSecurityUsers(collectEditFormData());
            document.getElementById('editSecurityUserModal').style.display = 'none';
        });
    }

    if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', confirmDeleteUser)
    if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    if (cancelUserEditBtn) cancelUserEditBtn.addEventListener('click', () =>  {document.getElementById('editSecurityUserModal').style.display = 'none'})
    if (closeSuccessModalMessage) closeSuccessModalMessage.addEventListener('click', closeSuccessModal)
    if (closeErrorModalBtn) closeErrorModalBtn.addEventListener('click', closeErrorMessageModal)
    await fetchRegisteredUsers()
}

export async function fetchRegisteredUsers() {
    const closeErrorModalBtn = document.getElementById('closeErrorModalBtn');
    const tbody = document.getElementById('userTableBody');
    if (!tbody) {
        showErrorMessageModal('userTableBody not found — skipping fetch.')
        return;
    }

    tbody.innerHTML = '';

    const response = await fetch(`${routes.users}/get_registered_users`, {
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

    result.data.forEach((user, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.Id}</td>
            <td>${user.UserName}</td>
            <td>${user.FormalName}</td>
            <td>${user.EmailAddress || ''}</td>
            <td>${user.Role}</td>
            <td>${user.CreatedAt}</td>
            <td style="text-align: center;">${user.Active}</td>
            <td style='text-align: center;'>
                <button id="editBtnCategoryId" class="editBtnProduct">Edit</button>
                <button id="deleteBtnCategoryId" class="deleteBtnProduct">Delete</button>
            </td>
        `

        const userUserBtn = row.querySelector(".editBtnProduct");
        if (userUserBtn) {
            userUserBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userFormToEdit(user)
            })
        }

        const deleteUserBtn = row.querySelector(".deleteBtnProduct");
        if (deleteUserBtn) {
            deleteUserBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                showDeleteModal(user)
            })
        }
        tbody.appendChild(row)
    })
}


export function showDeleteModal(user) {
    usersToDelete = user
    const message = document.getElementById('deleteMessage')
    message.textContent = `Are you sure you want to delete this user "${user.UserName}"?`
    document.getElementById('deleteSecurityUserModal').style.display = 'flex'
}

export function closeDeleteModal() {
    document.getElementById('deleteSecurityUserModal').style.display = 'none'
    usersToDelete = null
}

export async function confirmDeleteUser() {
    if (!usersToDelete) return;

    const { Id, UserName } = usersToDelete;
    const res = await fetch(`${routes.users}/delete`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ Id, UserName })
    })

    const result = await res.json()
    closeDeleteModal()
    if (result.success) {
        fetchRegisteredUsers()
    } else {
        alert(result.error_message)
    }
}

export function userFormToEdit(user) {
    isNew = false;
    currentEditId = user.Id
    document.getElementById('editSecurityUserModal').style.display = 'flex'

    const fieldMap = {
        EditUsername: 'UserName',
        EditPassword: 'Password',
        EditFirstname: 'FirstName',
        EditMiddlename: 'MiddleName',
        EditLastname: 'LastName',
        EditEmailaddress: 'EmailAddress',
        EditRole: 'Role',
        EditIsActive: 'Active'
    }

    for (const [elementId, key] of Object.entries(fieldMap)) {
        const el = document.getElementById(elementId);
        if (!el) continue;
        const value = user[key];
        
        if (el.type === 'checkbox') {
            el.checked = value === true || value === 1 || value === '1' || value === 'Yes' || value === 'yes' || value === 'Active' || value === 'active'
        } else if (el.type === 'date' && value) {
            el.value = new Date(value).toISOString().split('T')[0];
        } else {
            el.value = value ?? '';
        }
    }
}

export async function saveSecurityUsers (data) {
    data.isNew = isNew;

    const token = localStorage.getItem('token');
    const res = await fetch(`${routes.users}/save`, {
        method: 'POST',
        headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    })

    const result = await res.json()
    if (result.success) {
        showSuccessModal('User Registered Success')
        fetchRegisteredUsers()
    }
    else {
        showErrorMessageModal(result.message)
    }
}

function showSuccessModal(message) {
    document.getElementById('successModalMessage').textContent = message;
    document.getElementById('successModal').style.display = 'flex';
}

function closeSuccessModal() {
    document.getElementById('successModal').style.display = 'none';
}

export function showErrorMessageModal(message) {
    document.getElementById('errorModalMessage').textContent = message;
    document.getElementById('errorModal').style.display = 'flex';
}

export function closeErrorMessageModal() {
    document.getElementById('errorModal').style.display = 'none';
}
