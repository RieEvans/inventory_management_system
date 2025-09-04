
export function saveTokenToSession(token) {
    localStorage.setItem('token', token)

    const payload = parseJwt(token)
    if (!payload || !payload.exp) return

    const expiryInMs = payload.exp * 1000 - Date.now()
    if (expiryInMs > 0) {
        setTimeout(() => {
            localStorage.removeItem('token')
            alert('Session expired. Please log in again.')
            window.location.href = './view/login.html'
        }, expiryInMs)
    } else {
        localStorage.removeItem('token');
        window.location.href = './view/login.html'
    }
}

export function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        )
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null
    }
}