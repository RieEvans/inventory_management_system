const express = require('express');
const router = express.Router();
const sql = require('mssql');
const Sales = require('../model/sales')

router.get('/get_sales', async (req, res) => {
    const conn = res.locals.conn;
    try {
        const record = await conn.request()
            .query(`
                SELECT  
                        s.Id,
                        s.CustomerId,
                        c.CustomerName,
                        s.Type,
                        s.ProductId,
                        p.Category,
                        p.ItemName,
                        s.Quantity,
                        pg.CurrentStock,
                        s.UnitPrice,
                        s.TotalAmount,
                        FORMAT(s.CreationDate, 'MM/dd/yyyy') AS DateCreated,
                        s.Status
                FROM tblSales s
                INNER JOIN tblCustomers c ON c.Id = s.CustomerId
                INNER JOIN tblProducts p ON p.Id = s.ProductId
                LEFT JOIN tblProductGoods pg ON pg.ProductId = p.Id
                WHERE s.Type = 'Goods'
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
        const { OrderQuantity, TotalAmount, ...salesData } = data;
        salesData.Quantity = OrderQuantity;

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

router.post('/approve_disapprove', async (req, res) => {
    const conn = res.locals.conn;
    const data = req.body;
    try {
        let updatedCount = 0;

        for (const item of data) {

            const currentStatusResult = await conn.request()
                .input('Id', sql.Int, item.Id)
                .query(`
                    SELECT Status FROM tblSales WHERE Id = @Id
                `);

            const currentStatus = currentStatusResult.recordset[0]?.Status;

            if (currentStatus === 'Approved' && item.Status !== 'Approved') {
                return res.json({ success: false, error_message: 'Cannot disapprove an already approved sale.' });
            }

            const result = await conn.request()
                .input('Id', sql.Int, item.Id)
                .input('CustomerId', sql.Int, item.CustomerId)
                .input('ProductId', sql.Int, item.ProductId)
                .input('Status', sql.VarChar, item.Status)
                .query(`
                    UPDATE tblSales
                    SET Status = @Status
                    WHERE Id = @Id AND CustomerId = @CustomerId AND ProductId = @ProductId
                `);

            if (result.rowsAffected[0] > 0) {
                updatedCount += result.rowsAffected[0];

                if (item.Status === 'Approved' && currentStatus !== 'Approved') {
                    await conn.request()
                        .input('ProductId', sql.Int, item.ProductId)
                        .input('Qty', sql.Int, item.Quantity)
                        .query(`
                            UPDATE tblProductGoods
                            SET 
                                OpeningStock = CASE 
                                    WHEN OpeningStock >= @Qty THEN OpeningStock - @Qty
                                    ELSE 0 
                                END,
                                CurrentStock = CASE 
                                    WHEN CurrentStock >= @Qty THEN CurrentStock - @Qty
                                    ELSE 0 
                                END
                            WHERE ProductId = @ProductId
                        `);
                }
            }
        }
        res.json({ success: true, updatedCount });
    } catch (err) {
        res.json({ success: false, error_message: err.message });
    }
});


router.delete('/delete', async (req, res) => {
    const conn = res.locals.conn;
    const data = req.body;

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
    const type = req.query.type;

    try {
        const record = await conn.request()
            .input('Type', type)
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

router.get('/get_lookup_products', async (req, res) => {
    const conn = res.locals.conn;
    const type = req.query.type;

    try {
        const record = await conn.request()
            .input('Type', type)
            .query(`
                SELECT  p.Id,
                        p.ProductType,
                        p.ItemName,
                        p.ItemCode,
                        p.UnitPrice,
                        pg.CurrentStock
                FROM tblProducts p 
                LEFT JOIN tblProductGoods pg ON pg.ProductId = p.Id
                LEFT JOIN tblProductServices ps ON ps.ProductId = p.Id
                WHERE p.ProductType = @Type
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