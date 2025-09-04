const express = require('express')
const router = express.Router()
const sql = require('mssql')
const Customers = require('../model/customers')
const Series = require('../model/series')

router.get('/', async (req, res) => {
    res.json({success: true})
})

router.get('/get_customer', async (req, res) => {
    const companyId = 1
    const userId = 1
    const conn = res.locals.conn
    try {
        const record = await conn.request()
            .input('CompanyId', sql.Int, companyId)
            .query(`SELECT  Id, 
                            CustomerAccountCode,
                            FirstName,
                            MiddleName,
                            LastName,
                            CustomerName,
                            EmailAddress,
                            Address,
                            ContactNumber,
                            CreatedAt
                    FROM tblCustomers `)

        if (!record.recordset || record.recordset.length === 0) throw new Error('No Customer Record Found')
        
        res.json({success: true, data: record.recordset})
    } catch (err) {
        res.json({success: false, error_message: err.message})
    }
})

router.post('/save', async (req, res) => {
    const conn = res.locals.conn;
    const data = req.body;
    const model = new Customers(conn);
    const series = new Series(conn);
    try {
        const isUpdate = !!data.Id;

        const dupCheck = await conn.request()
            .input('CompanyId', sql.Int, 1)
            .input('CustomerAccountCode', sql.VarChar(50), data.CustomerAccountCode?.trim() || null)
            .input('Id', sql.Int, data.Id || 0)
            .query(`
                SELECT 1 AS Dup 
                FROM tblCustomers 
                WHERE CompanyId = @CompanyId 
                AND CustomerAccountCode = @CustomerAccountCode
                AND Id <> @Id
            `);

        if (dupCheck.recordset.length) {
            throw new Error('Customer code already exists');
        }

        if (isUpdate) {
            await model.update(data.Id, data);
        } else {
            let generatedSeries = await series.get('CUST', 1)
            data.CustomerAccountCode = generatedSeries
            await model.insert(data);
        }

        res.json({ success: true });
    } catch (err) {
        res.json({ success: false, error_message: err.message });
    }
});


router.delete('/delete', async (req, res) => {
    const conn = res.locals.conn
    const data = req.body
    try {
        let Id = data['Id']
        if (!Id) throw new Error('Invalid ID provided.')

        const model = new Customers(conn)
        await model.delete(Id)
        
        res.json({ success: true })
    } catch (e) {
        console.error('Delete Error:', e.message)
        res.json({ success: false, error_message: e.message })
    }
})

router.post('/import', async (req, res) => {
    const conn = res.locals.conn;
    const importData = req.body;
    const model = new Customers(conn);
    const tran = conn.transaction();
    const errorLogs = [];
    
    try {
        let lineNo = 2,
            noOfRecordsImported = 0;

        await tran.begin();
        const series = new Series(tran)
        for (const data of importData) {
            try {
                const customerCode = data.CustomerAccountCode?.trim();

                const dupCheck = await tran.request()
                    .input('CustomerAccountCode', sql.VarChar(50), customerCode)
                    .query(`
                        SELECT Id 
                        FROM tblCustomers 
                        WHERE CustomerAccountCode = @CustomerAccountCode
                    `)
                
                if (dupCheck.recordset.length) {
                    const existingId = dupCheck.recordset[0].Id;
                    await model.update(existingId, data);
                } else {
                    let generatedSeries = await series.get('CUST', 1)
                    data.CustomerAccountCode = generatedSeries
                    await model.insert(data);
                }
                noOfRecordsImported += 1
            } catch (e) {
                errorLogs.push(`Line ${lineNo}: ${e.message}`);
            }
            lineNo++
        }

        await tran.commit();
        res.json({success: true, message: errorLogs || [], imported_records_count: noOfRecordsImported});
    } catch (err) {
        await tran.rollback();
        res.json({ success: false, error_message: err.message });
    }
}); 

module.exports = router