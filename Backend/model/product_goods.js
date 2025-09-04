const sql = require('mssql')
const MSSQLAdapter = require('../helpers/mssql_adapter')

class ProductGoods extends MSSQLAdapter {
    constructor(conn) {
        super(conn)
        this.tableName = 'tblProductGoods'
        this.primaryKey = 'ProductId'
    }

    async insert(tran, productId, data) {
        await tran.request()
            .input('ProductId', sql.Int, productId)
            .input('UnitOfMeasure', sql.VarChar, data.UnitOfMeasure)
            .input('IsReturnableItem', sql.Bit, data.IsReturnableItem)
            .input('Manufacturer', sql.VarChar, data.Manufacturer)
            .input('IsDamagedItem', sql.Bit, data.IsDamagedItem)
            .input('Dimensions', sql.VarChar, data.Dimensions)
            .input('Weight', sql.VarChar, data.Weight)
            .input('Color', sql.VarChar, data.Color)
            .input('OpeningStock', sql.Int, data.OpeningStock)
            .input('CurrentStock', sql.Int, data.CurrentStock)
            .input('StockIn', sql.Int, data.StockIn)
            .input('StockOut', sql.Int, data.StockOut)
            .input('ReorderLevel', sql.Int, data.ReorderLevel)
            .input('ExpirationDate', sql.Date, data.ExpirationDate)
            .query(`
                INSERT INTO ${this.tableName} (
                    ProductId,
                    UnitOfMeasure,
                    IsReturnableItem,
                    Manufacturer,
                    IsDamagedItem,
                    Dimensions,
                    Weight,
                    Color,
                    OpeningStock,
                    CurrentStock,
                    StockIn,
                    StockOut,
                    ReorderLevel,
                    ExpirationDate
                ) VALUES (
                    @ProductId,
                    @UnitOfMeasure,
                    @IsReturnableItem,
                    @Manufacturer,
                    @IsDamagedItem,
                    @Dimensions,
                    @Weight,
                    @Color,
                    @OpeningStock,
                    @CurrentStock,
                    @StockIn,
                    @StockOut,
                    @ReorderLevel,
                    @ExpirationDate
                )
            `);
    }

    async update(id, data) {
        await super.update(id, {
            UnitOfMeasure: data.UnitOfMeasure,
            IsReturnableItem: data.IsReturnableItem,
            Manufacturer: data.Manufacturer,
            IsDamagedItem: data.IsDamagedItem,
            Dimensions: data.Dimensions,
            Weight: data.Weight,
            Color: data.Color,
            OpeningStock: data.OpeningStock,
            CurrentStock: data.CurrentStock,
            StockIn: data.StockIn,
            StockOut: data.StockOut,
            ReorderLevel: data.ReorderLevel,
            ExpirationDate: data.ExpirationDate,
        });
    }

}

module.exports = ProductGoods
