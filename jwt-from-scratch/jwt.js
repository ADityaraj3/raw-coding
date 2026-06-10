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

    if(parts.length != 3) {
        throw new Error("Invalid token");
    }

    const header = JSON.parse(base64urlDecoding(parts[0]));
    const payload = JSON.parse(base64urlDecoding(parts[1]));

    if(new Date().getTime() > payload.exp){
        console.log("Token expired");
        return false;
    }

    const base64UrlHeader = parts[0];
    const base64UrlPayload = parts[1];

    const signature = parts[2];

    const reSignature = getSignature(base64UrlHeader, base64UrlPayload, secret, header.alg);

    return reSignature === signature;
}

module.exports = {
    createToken,
    verifyToken
}