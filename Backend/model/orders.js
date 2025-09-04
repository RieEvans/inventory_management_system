const sql = require('sql')
const MSSQLAdapter = require('../helpers/mssql_adapter')

class Orders extends MSSQLAdapter {
    constructor(conn) {
        super(conn)
        this.tableName = 'tblOrders'
        this.primaryKey = 'Id'
    }
}

module.exports = Orders