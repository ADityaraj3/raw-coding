const { error } = require('console');
const { base64urlEncoding, base64urlDecoding } = require('./base64');
const crypto = require('crypto');

const supportedAlgorithms = {
    HS256: { alg: 'sha256' },
    HS384: { alg: 'sha384' },
    HS512: { alg: 'sha512' },
};

const createToken = (payload, header, secret, algorithm) => {
    const encodedHeader = base64urlEncoding(header);
    const encodePayload = base64urlEncoding(payload);

    const signature = getSignature(encodedHeader, encodePayload, secret, algorithm || 'HS256');

    return encodedHeader + '.' + encodePayload + '.' + signature;
}

//encryption
const getSignature = (encodedHeader, encodePayload, secret, algorithm) => {
    const currentAlgorithm = supportedAlgorithms[algorithm];
    if (!currentAlgorithm) {
        throw new Error("This algorithm is currently not supported!");
    }

    const dataToSign = encodedHeader + '.' + encodePayload;

    const encryptedPayload = encodeURIComponent(
        crypto.createHmac(currentAlgorithm.alg, secret)
            .update(dataToSign)
            .digest('base64')
    )

    return encryptedPayload;
}

//dencryption
const verifyToken = (token, secret) => {
    const parts = token.split('.');

    if (parts.length != 3) {
        throw new Error("Invalid token");
    }

    const header = JSON.parse(base64urlDecoding(parts[0]));
    const payload = JSON.parse(base64urlDecoding(parts[1]));

    const now = Math.floor(Date.now() / 1000);

    if (now > payload.exp) {
        console.log("Token expired");
        return false;
    }

    const base64UrlHeader = parts[0];
    const base64UrlPayload = parts[1];

    const signature = parts[2];

    const reSignature = getSignature(base64UrlHeader, base64UrlPayload, secret, header.alg);

    return reSignature === signature;
}

const isRefreshTokenValid = (token) => {
    const decodedToken = JSON.parse(base64urlDecoding(token));

    const now = Math.floor(Date.now() / 1000);

    if (now > decodedToken.exp) {
        return false;
    }

    return true;

}

const refreshAccessToken = (token, secret) => {

    const parts = token.split('.');

    const encodedHeader = parts[0];
    const encodePayload = parts[1];

    const header = JSON.parse(base64urlDecoding(encodedHeader));
    const payload = JSON.parse(base64urlDecoding(encodePayload));

    payload.exp = Math.floor(Date.now() / 1000) + (1 * 5);

    return createToken(payload, header, secret, header.alg);

}

module.exports = {
    createToken,
    verifyToken,
    isRefreshTokenValid,
    refreshAccessToken
}