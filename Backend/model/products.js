const sql = require('mssql');
const MSSQLAdapter = require('../helpers/mssql_adapter');

class Products extends MSSQLAdapter {
    constructor(conn) {
        super(conn);
        this.tableName = 'tblProducts';
        this.primaryKey = 'Id';
    }

    async insert(tran, data) {
        const result = await tran.request()
            .input('ProductType', sql.VarChar, data.ProductType)
            .input('ItemName', sql.VarChar, data.PackageName || data.ItemName)
            .input('ItemCode', sql.VarChar, data.PackageCode || data.ItemCode)
            .input('Category', sql.VarChar, data.Category)
            .input('UnitPrice', sql.Decimal(18, 2), data.PromoPrice || data.UnitPrice)
            .input('Description', sql.VarChar, data.Description)
            .query(`
                INSERT INTO ${this.tableName} 
                (ProductType, ItemName, ItemCode, Category, UnitPrice, Description)
                OUTPUT INSERTED.Id AS ProductId
                VALUES (@ProductType, @ItemName, @ItemCode, @Category, @UnitPrice, @Description)
            `);

        return result.recordset[0].ProductId;
    }

    async update(data) {
        await super.update(data.Id, {
            ProductType: data.ProductType,
            ItemName: data.PackageName || data.ItemName,
            ItemCode: data.PackageCode || data.ItemCode,
            Category: data.Category,
            UnitPrice: data.PromoPrice || data.UnitPrice,
            Description: data.Description
        });
    }
}

module.exports = Products;
