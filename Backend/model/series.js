const sql = require('mssql');
const MSSQLAdapter = require('../helpers/mssql_adapter');

class Series extends MSSQLAdapter {
    constructor(conn) {
        super(conn);
        this.conn = conn;
        this.tableName = 'tblSeries';
        this.primaryKey = 'Id';
    }

    async read(code, companyId) {
        const request = this.conn.request();
        request.input('Code', sql.VarChar, code);
        request.input('CompanyId', sql.Int, companyId);

        const result = await request.query(`
            SET NOCOUNT ON;

            DECLARE @NextNumber VARCHAR(6);

            SELECT @NextNumber = RIGHT('000000' + CAST(NextNumber AS VARCHAR), 6)
            FROM tblCompanySeries
            WHERE CompanyId = @CompanyId AND Code = @Code;

            SELECT CAST(@Code + '-' + @NextNumber AS VARCHAR) AS NextNumber;
        `);

        return result.recordset[0]?.NextNumber || null;
    }

    async get(code, companyId) {
        const number = await this.read(code, companyId);

        await this.conn.request()
            .input('Code', sql.VarChar, code)
            .input('CompanyId', sql.Int, companyId)
            .query(`UPDATE tblCompanySeries SET NextNumber = NextNumber + 1 WHERE Code = @Code AND CompanyId = @CompanyId`);

        return number;
    }
}

module.exports = Series;
