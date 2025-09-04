const crypto = require('crypto')
const moment = require('moment')

const salt = 'jeon_S@lt_#2211'

const toSha256 = function(str) {
    let s = salt + (str ? str : '');
    let hash = crypto.createHash('sha256').update(s).digest('hex')

    return hash.toUpperCase();
    }

function toBase64(str) {
    return Buffer.from(str, 'hex').toString('base64')
}

function fromBase64(str) {
    let s = Buffer.from(str, 'base64').toString('ascii')

    return s
}

const rc4Encrypt = function(str) {
    let key = toSha256()
    let cipher = crypto.createCipheriv('rc4', key, '')
    let ciphertext = cipher.update(str, 'ascii', 'hex')

    return toBase64(ciphertext)
}

const rc4Decrypt = function(str) {
    let key = toSha256()
    let decipher = crypto.createDecipheriv('rc4', key, '')
    let text = decipher.update(fromBase64(str), 'ascii', 'ascii')

    return text
}

const generateSha1 = () => {
    const shasum = crypto.createHash('sha1')
    return shasum.update(moment().valueOf + Math.floor(Math.random() * 1000)).digest('hex')
}

module.exports = {
    toSha256,
    rc4Encrypt,
    rc4Decrypt,
    generateSha1
}