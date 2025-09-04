const sql = require('sql')
const MSSQLAdapter = require('../helpers/mssql_adapter')

class OrderDetails extends MSSQLAdapter {
    constructor(conn) {
        super(conn)
        this.tableName = 'tblOrderDetails'
        this.primaryKey = 'Id'
    }
}

module.exports = OrderDetails