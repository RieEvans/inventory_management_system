const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const sql = require('mssql')
const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'jeon_S@lt_#2211';

router.post('/login', async (req, res) => {
    const conn = res.locals.conn;
    const { username, password } = req.body;

    try {
        const result = await conn.request()
            .input('UserName', sql.VarChar(250), username)
            .query('SELECT TOP 1 * FROM tblSecurityUsers WHERE UserName = @UserName');

        const user = result.recordset[0];
        if (!user) return res.status(401).json({ success: false, message: 'User not found' })

        const storedHash = (user.Password || '').trim()
        const isMatch    = await bcrypt.compare(password, storedHash)
        if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid password' })

        const payload = {
            userId: user.Id,
            username: user.UserName,
            role: user.Role
        }

        let token;
        token = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' })
        res.json({ success: true, token });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

module.exports = router;
