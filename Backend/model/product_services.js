const sql = require('mssql');
const MSSQLAdapter = require('../helpers/mssql_adapter');

class ProductServices extends MSSQLAdapter {
    constructor(conn) {
        super(conn);
        this.tableName = 'tblProductServices';
        this.primaryKey = 'ProductId';
    }

    async insert(tran, productId, data) {
        await tran.request()
            .input('ProductId', sql.Int, productId)
            .input('PackageName', sql.VarChar, data.PackageName)
            .input('PackageCode', sql.VarChar, data.PackageCode)
            .input('PromoPrice', sql.Decimal(18, 2), data.PromoPrice)
            .input('Tags', sql.VarChar, data.Tags)
            .input('HandledBy', sql.VarChar, data.HandledBy)
            .input('ValidityPeriod', sql.Date, data.ValidityPeriod)
            .input('PromoType', sql.VarChar, data.PromoType)
            .query(`
                INSERT INTO ${this.tableName} (
                    ProductId, PackageName, PackageCode, PromoPrice,
                    Tags, HandledBy, ValidityPeriod, PromoType
                )
                VALUES (
                    @ProductId, @PackageName, @PackageCode, @PromoPrice,
                    @Tags, @HandledBy, @ValidityPeriod, @PromoType
                )
            `);
    }

    async update(id, data) {
        await super.update(id, {
            PackageName: data.PackageName,
            PackageCode: data.PackageCode,
            PromoPrice: data.PromoPrice,
            Tags: data.Tags,
            HandledBy: data.HandledBy,
            ValidityPeriod: data.ValidityPeriod,
            PromoType: data.PromoType
        });
    }
}

module.exports = ProductServices;
