const { base64urlEncoding } = require('../jwt-from-scratch/base64');
const jwt = require('./jwt');
require('dotenv').config();

const header = {
    alg: 'HS256',
    type: 'JWT'
};

const payload = {
    "sub": "1234567890",
    "name": "Logan Roy",
    "admin": true,
    "iat": 1516239022,
    "exp": Math.floor(Date.now() / 1000) + (1 * 5)
    // expires in 5 seconds
};

let token = jwt.createToken(payload, header, process.env.JWT_SECRET, header.alg);

console.log(token);

const refreshTokenRaw = {
    exp: Math.floor(Date.now() / 1000) + (1 * 60)
    // expires in 60 seconds
}

const refreshToken = base64urlEncoding(refreshTokenRaw);

setInterval(() => {
    const isVerified = jwt.verifyToken(token, process.env.JWT_SECRET);

    console.log(`Access token verified: ${isVerified}`);

    const isRefreshTokenValid = jwt.isRefreshTokenValid(refreshToken);

    if (isRefreshTokenValid && !isVerified) {
        token = jwt.refreshAccessToken(token, process.env.JWT_SECRET);

        console.log("refreshed access token: ", token);
    }

}, 4000);


