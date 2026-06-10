const { base64urlEncoding } = require('./base64');
const jwt = require('./jwt')
require('dotenv').config();

const header = {
    alg: 'HS256',
    type: 'JWT'
};

const payload = {
    "sub": "1234567890",
    "name": "Friedrich Nietzsche",
    "admin": true,
    "iat": 1516239022
};

const token = jwt.createToken(payload, header, process.env.JWT_SECRET, header.alg);

console.log(token);

const modifiedPayload = {
    "sub": "1234567890",
    "name": "Friedrich Nietzschzz",
    "admin": true,
    "iat": 1516239022
};

const oldTokenParts = token.split('.');

const newToken = oldTokenParts[0] + '.' + base64urlEncoding(modifiedPayload) + '.' + oldTokenParts[2];

const verifyToken = jwt.verifyToken(newToken, process.env.JWT_SECRET)

console.log(verifyToken)

return token;
