const sql = require('sql')
const MSSQLAdapter = require('../helpers/mssql_adapter')

class Categories extends MSSQLAdapter {
    constructor(conn) {
        super(conn)
        this.tableName = 'tblCategories'
        this.primaryKey = 'Id'
    }
}

module.exports = Categories