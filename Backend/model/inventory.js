const sql = require('sql')
const MSSQLAdapter = require('../helpers/mssql_adapter')

class Inventory extends MSSQLAdapter {
    constructor(conn) {
        super(conn)
        this.tableName = 'tblInventory'
        this.primaryKey = 'Id'
    }
}

module.exports = Inventory