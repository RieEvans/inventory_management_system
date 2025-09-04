const express = require('express');
const router = express.Router();
const sql = require('mssql');

router.get('/get_total_products', async (req, res) => {
    const conn = res.locals.conn;

    try {
        const result = await conn.request()
            .query(`
                SELECT 
                    SUM(CASE WHEN ProductType = 'goods' THEN 1 ELSE 0 END) AS total_goods,
                    SUM(CASE WHEN ProductType = 'service' THEN 1 ELSE 0 END) AS total_services
                FROM tblProducts
            `);

        const { total_goods, total_services } = result.recordset[0];

        res.json({
            success: true,
            total_goods,
            total_services
        });

    } catch (err) {
        res.json({
            success: false,
            error_message: err.message
        });
    }
});

router.get('/get_total_customers', async (req, res) => {
    const conn = res.locals.conn;

    try {
        const result = await conn.request()
            .query(`
                SELECT
                    COUNT(*) AS TotalCustomers
                FROM tblCustomers
            `);

        const total_customers = result.recordset[0].TotalCustomers;
        res.json({
            success: true,
            total_customers
        });

    } catch (err) {
        res.json({
            success: false,
            error_message: err.message
        });
    }
});

router.get('/get_security_users', async (req, res) => {
    const conn = res.locals.conn;

    try {
        const record = await conn.request()
            .query(`
                SELECT	UserName,
                        Role,
                        Active
                FROM tblSecurityUsers
            `);

        res.json({success: true, data: record.recordset});

    } catch (err) {
        res.json({
            success: false,
            error_message: err.message
        });
    }
});

module.exports = router;
