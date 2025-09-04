const sql = require('sql')
const MSSQLAdapter = require('../helpers/mssql_adapter')

class SecurityUsers extends MSSQLAdapter {
    constructor(conn) {
        super(conn)
        this.tableName = 'tblSecurityUsers'
        this.primaryKey = 'Id'
    }
}

module.exports = SecurityUsers