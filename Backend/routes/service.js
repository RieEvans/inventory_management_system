const express = require('express');
const router = express.Router();
const sql = require('mssql');
const Sales = require('../model/sales')

router.get('/get_services', async (req, res) => {
    const conn = res.locals.conn;
    try {
        const record = await conn.request()
            .query(`
                SELECT  
                        s.Id,
                        s.CustomerId,
                        c.CustomerName,
						s.Type,
						P.Category,
						ps.PackageName,
						ps.PromoPrice
                FROM tblSales s
                INNER JOIN tblCustomers c ON c.Id = s.CustomerId
                INNER JOIN tblProducts p ON p.Id = s.ProductId
                LEFT JOIN tblProductServices ps ON ps.ProductId = p.Id
				WHERE s.Type = 'Service'
            `);
        res.json({ success: true, data: record.recordset });
    } catch (err) {
        res.json({ success: false, error_message: err.message });
    }
});

router.post('/save', async (req, res) => {
    const conn = res.locals.conn;
    const data = req.body;

    try {
        const isUpdate = !!data.Id;
        const { OrderQuantity, TotalAmount, PromoPrice, ...salesData } = data;
        salesData.UnitPrice = PromoPrice; 

        const model = new Sales(conn);
        if (isUpdate) {
            await model.update(data.Id, salesData);
        } else {
            await model.insert(salesData);
        }

        res.json({ success: true });
    } catch (err) {
        res.json({ success: false, error_message: err.message });
    }
});

router.delete('/delete', async (req, res) => {
    const conn = res.locals.conn;
    const data = req.body;
    console.log(data)
    try {
        const Id = data['Id'];
        if (!Id) throw new Error('Invalid ID provided.');
        const model = new Sales(conn);
        await model.delete(Id)
        res.json({ success: true });
    } catch (e) {
        res.json({ success: false, error_message: e.message });
    }
});


router.get('/get_lookup_customers', async (req, res) => {
    const conn = res.locals.conn;

    try {
        const record = await conn.request()
            .query(`
                SELECT Id, 
                        CustomerName
                FROM tblCustomers
            `);

        if (!record.recordset || record.recordset.length === 0) throw new Error('No Record Found');

        res.json({ success: true, data: record.recordset });
    } catch (err) {
        res.json({ success: false, error_message: err.message });
    }
});

router.get('/get_lookup_services', async (req, res) => {
    const conn = res.locals.conn;

    try {
        const record = await conn.request()
            .query(`
				SELECT  p.Id,
                        p.ProductType,
                        p.ItemName,
                        p.ItemCode,
						ps.PackageName,
						ps.PackageCode,
                        p.UnitPrice,
						ps.PromoPrice
                FROM tblProducts p 
                LEFT JOIN tblProductServices ps ON ps.ProductId = p.Id
                WHERE p.ProductType = 'Service'
            `);

        if (!record.recordset || record.recordset.length === 0) {
            throw new Error('No products found');
        }
        res.json({ success: true, data: record.recordset });
    } catch (err) {
        res.json({ success: false, error_message: err.message });
    }
});

module.exports = router