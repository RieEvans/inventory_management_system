const sql = require('sql')
const MSSQLAdapter = require('../helpers/mssql_adapter')

class Suppliers extends MSSQLAdapter {
    constructor(conn) {
        super(conn)
        this.tableName = 'tblSuppliers'
        this.primaryKey = 'Id'
    }
}

module.exports = Suppliers