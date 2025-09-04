const auth = require('./auth')
const dashboardRoutes = require('./dashboard')
const customerRoutes = require('./customers')
const productRoutes = require('./products')
const categoriesRoutes = require('./categories')
const salesRoutes = require('./sales')
const serviceRoutes = require('./service')
const usersRoutes = require('./users')

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'jeon_S@lt_#2211';

function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ success: false, message: 'Invalid token' });
    }
}

const mountRoutes = (app) => {
    app.use('/auth', auth)
    app.use('/dashboard', requireAuth, dashboardRoutes)
    app.use('/customers', requireAuth, customerRoutes)
    app.use('/products', requireAuth, productRoutes)
    app.use('/categories', requireAuth, categoriesRoutes)
    app.use('/sales', requireAuth, salesRoutes)
    app.use('/service', requireAuth, serviceRoutes)
    app.use('/users', requireAuth, usersRoutes)
}

module.exports = mountRoutes