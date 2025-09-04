const express = require('express');
const router = express.Router();
const sql = require('mssql');
const Categories = require('../model/categories')

router.get('/get_categories', async (req, res) => {
    const conn = res.locals.conn;
    try {
        const record = await conn.request()
            .query(`
                SELECT  Id,
                        Code,
                        Name,
                        IsProductGoods,
                        IsProductService,
                        CASE 
                            WHEN IsProductGoods = 1 THEN 'Goods'
                            WHEN IsProductService = 1 THEN 'Service'
                        END AS ProductType,
                        CASE
                            WHEN Active = 'true' THEN 'Yes'
                            ELSE 'No'
						END AS Active
                FROM tblCategories
            `);
        res.json({ success: true, data: record.recordset });
    } catch (err) {
        res.json({ success: false, error_message: err.message });
    }
});

router.post('/save_categories', async (req, res) => {
    const conn = res.locals.conn;
    const data = req.body;
    try {
        const isUpdate = !!data.Id;
        const { isNew, ...categoryData } = data;

        const model = new Categories(conn);

        if (isUpdate) {
            await model.update(data.Id, categoryData);
        } else {
            await model.insert(categoryData);
        }
        res.json({ success: true });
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
        const model = new Categories(conn);
        await model.delete(Id)
        res.json({ success: true });
    } catch (e) {
        res.json({ success: false, error_message: e.message });
    }
});

module.exports = router