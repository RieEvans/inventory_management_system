const sql = require('sql')
const MSSQLAdapter = require('../helpers/mssql_adapter')

class Customers extends MSSQLAdapter {
    constructor(conn) {
        super(conn)
        this.tableName = 'tblCustomers'
        this.primaryKey = 'Id'
    }
}

module.exports = Customers