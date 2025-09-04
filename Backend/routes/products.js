const express = require('express')
const router = express.Router()
const sql = require('mssql')
const Products = require('../model/products')
const ProductServices = require('../model/product_services')
const ProductGoods = require('../model/product_goods')

router.get('/get_products', async (req, res) => {
    const conn = res.locals.conn;
    try {
        const record = await conn.request()
            .query(`
                SELECT 
                    p.Id, p.ProductType, p.ItemName, p.ItemCode, p.Category, p.UnitPrice, p.Description,
                    pg.ProductId AS ProductGoodsId, pg.UnitOfMeasure,
                    pg.IsReturnableItem, pg.Manufacturer, pg.IsDamagedItem, pg.Dimensions, 
                    pg.Weight, pg.Color, pg.OpeningStock, pg.CurrentStock,
                    pg.StockIn, pg.StockOut, pg.ReorderLevel, pg.ExpirationDate,
                    ps.ProductId AS ProductServiceId, ps.PackageName, ps.PackageCode,
                    ps.PromoPrice, ps.Tags,
                    ps.HandledBy,ps.ValidityPeriod,
                    ps.PromoType
                FROM tblProducts p
                    LEFT JOIN tblProductGoods pg ON pg.ProductId = p.Id
                    LEFT JOIN tblProductServices ps ON ps.ProductId = p.Id
                ORDER BY p.Id
            `);

        if (!record.recordset || record.recordset.length === 0) throw new Error('No Product Record Found');

        res.json({ success: true, data: record.recordset });
    } catch (err) {
        res.json({ success: false, error_message: err.message });
    }
});

router.post('/save_products', async (req, res) => {
    const conn = res.locals.conn;
    const data = req.body;
    const tran = conn.transaction();

    try {
        await tran.begin();
        const productModel = new Products(tran);
        const productServicesModel = new ProductServices(tran);
        const productGoodsModel = new ProductGoods(tran);
            
        if (data.ExpirationDate === '' || data.ExpirationDate == null) {
            data.ExpirationDate = new Date();
        }
        if (data.ValidityPeriod === '' || data.ValidityPeriod == null) {
            data.ValidityPeriod = new Date();
        }

        if (data.isNew) {
            if (data.ProductType === 'Service') {
                const productId = await productModel.insert(tran, data)
                await productServicesModel.insert(tran, productId, data)
            }
            if (data.ProductType === 'Goods') {
                const productId = await productModel.insert(tran, data)
                await productGoodsModel.insert(tran, productId, data)
            }
        }
        else {
            await productModel.update(data);
            
            if (data.ProductType === 'Service') {
                await productServicesModel.update(data.Id, data);
            }

            if (data.ProductType === 'Goods') {
                await productGoodsModel.update(data.Id, data);
            }
        }
        
        await tran.commit();
        res.json({ success: true });
    } catch (e) {
        await tran.rollback();
        res.status(500).json({ success: false, error_message: e.message });
    }
});

router.delete('/delete', async (req, res) => {
    const conn = res.locals.conn;
    const data = req.body;

    try {
        const Id = data['Id'];
        if (!Id) throw new Error('Invalid ID provided.');

        const result = await conn.request()
            .input('Id', sql.Int, Id)
            .query(`
                SELECT ProductType FROM tblProducts WHERE Id = @Id
            `);

        if (result.recordset.length === 0) {
            throw new Error('Product not found.');
        }

        const productType = result.recordset[0].ProductType;

        if (productType === 'Goods') {
            const productGoods = new ProductGoods(conn);
            await productGoods.delete(Id);
        } else if (productType === 'Service') {
            const productService = new ProductServices(conn);
            await productService.delete(Id);
        } else {
            throw new Error(`Invalid ProductType: ${productType}`);
        }

        const product = new Products(conn);
        await product.delete(Id);

        res.json({ success: true });

    } catch (e) {
        console.error('Delete Error:', e.message);
        res.json({ success: false, error_message: e.message });
    }
});

router.get('/get_lookup_categories', async (req, res) => {
    const conn = res.locals.conn;
    const type = req.query.type; // either 'Goods' or 'Service'

    if (!['Goods', 'Service'].includes(type)) {
        return res.json({ success: false, error_message: 'Invalid category type' });
    }

    try {
        const record = await conn.request()
            .input('Type', type)
            .query(`
                SELECT Id, Code, Name
                FROM tblCategories
                WHERE Active = 1
                AND (
                    (@Type = 'Goods' AND IsProductGoods = 1)
                    OR
                    (@Type = 'Service' AND IsProductService = 1)
                )
            `);

        if (!record.recordset || record.recordset.length === 0) throw new Error('No Record Found');

        res.json({ success: true, data: record.recordset });
    } catch (err) {
        res.json({ success: false, error_message: err.message });
    }
});


module.exports = router