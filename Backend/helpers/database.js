const sql = require('mssql');
require('dotenv').config({silent: true});

const sqlConfig = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'masterkey_2233#',
    database: process.env.DB_NAME || 'InventoryDB',
    server: process.env.DB_SERVER || 'localhost',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 2019,
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000,
    },
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: false,
    },
};

const dbMiddleWare = async (req, res, next) => {
    if (!res.locals.conn) {
        try {
            const pool = await sql.connect(sqlConfig);
            res.locals.conn = pool;
        } catch (error) {
            console.error('Database connection failed:', error.message);
            return res.status(500).json({ message: 'Database connection failed' });
        }
    }
    next();
};

module.exports = dbMiddleWare;
