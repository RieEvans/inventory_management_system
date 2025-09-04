const sql = require('sql')
const MSSQLAdapter = require('../helpers/mssql_adapter')

class Sales extends MSSQLAdapter {
    constructor(conn) {
        super(conn)
        this.tableName = 'tblSales'
        this.primaryKey = 'Id'
    }
}

module.exports = Sales