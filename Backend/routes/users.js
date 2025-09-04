const express = require('express');
const router = express.Router();
const sql = require('mssql');
const bcrypt = require('bcryptjs')
const SecurityUsers = require('../model/security_users')

router.get('/get_registered_users', async (req, res) => {
    const conn = res.locals.conn;
    try {
        const record = await conn.request()
            .query(`
                SELECT Id,
                        UserName,
                        FormalName,
                        Password,
                        FirstName,
                        MiddleName,
                        LastName,
                        EmailAddress,
                        Role,
                        FORMAT(CreatedAt, 'MM/dd/yyyy') AS CreatedAt,
                        CASE 
                            WHEN Active = 1 THEN 'Active'
                            WHEN Active = 0 THEN 'Inactive'
                        END AS Active
                FROM tblSecurityUsers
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
        const { isNew, ...userData } = data;

        const hashPassword = await bcrypt.hash(data['Password'], 10);
        userData.Password = hashPassword

        const model = new SecurityUsers(conn)
        console.log(userData)
        if (isUpdate) {
            await model.update(data.Id, userData);
        } else {
            await model.insert(userData);
        }

        res.json({ success: true, message: 'User registered successfully' });
    } catch (e) {
        res.json({ success: false, message: e.message });
    }
});

router.delete('/delete', async (req, res) => {
    const conn = res.locals.conn;
    const data = req.body;

    try {
        const Id = data['Id'];
        if (!Id) throw new Error('Invalid ID provided.');
        const model = new SecurityUsers(conn);
        await model.delete(Id)
        res.json({ success: true });
    } catch (e) {
        res.json({ success: false, error_message: e.message });
    }
});

module.exports = router