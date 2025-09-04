import {saveTokenToSession} from './auth_helper.js'

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const token = localStorage.getItem('token')

  try {
    const res = await fetch(`${routes.auth}/login`, {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ username, password }),
    });

    const result = await res.json();

    if (result.success) {
      saveTokenToSession(result.token);
      window.location.href = '../index.html';
    } else {
      document.getElementById('loginError').textContent = result.message || 'Login failed.';
      document.getElementById('loginError').style.display = 'block';
    }
  } catch (err) {
    console.error('Login error:', err);
    document.getElementById('loginError').textContent = 'Server error.';
    document.getElementById('loginError').style.display = 'block';
  }
})