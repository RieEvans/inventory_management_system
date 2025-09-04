const token = localStorage.getItem('token');

export async function loadDashboardData() {
    getTotalNumberOfProducts()
    getTotalNumberOfCustomers()
    getSecurityUsersManagment()
}

export async function getTotalNumberOfProducts () {
    try {
        const response = await fetch(`${routes.dashboard}/get_total_products`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (document.getElementById('totalGoodsCount')) {
            document.getElementById('totalGoodsCount').textContent = result.total_goods ?? 0;
        }

        if (document.getElementById('totalServicesCount')) {
            document.getElementById('totalServicesCount').textContent = result.total_services ?? 0;
        }
    } catch (error) {
        alert('Error fetching total products:', error)
        console.error('Error fetching total products:', error);
    }
}

export async function getTotalNumberOfCustomers () {
    try {
        const response = await fetch(`${routes.dashboard}/get_total_customers`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (document.getElementById('totalCustomerCount')) {
            document.getElementById('totalCustomerCount').textContent = result.total_customers ?? 0;
        }

    } catch (error) {
        alert('Error fetching total products:', error)
        console.error('Error fetching total products:', error);
    }
}

export async function getSecurityUsersManagment () {
    try {
        const response = await fetch(`${routes.dashboard}/get_security_users`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!result.success) {
            console.error('Failed to fetch security users:', result.error_message);
            return;
        }

        const tbody = document.querySelector('.securityUserMangementTableBody');
        tbody.innerHTML = '';

        result.data.forEach(user => {
            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td>${user.UserName}</td>
                <td>${user.Role}</td>
                <td>${user.Active ? 'Active' : 'Inactive'}</td>
            `;

            tbody.appendChild(tr);
        });

    } catch (error) {
        alert('Error fetching security users');
        console.error('Error fetching security users:', error);
    }
}



