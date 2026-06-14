const { base64urlEncoding, base64urlDecoding } = require('./base64');
const crypto = require('crypto');

const supportedAlgorithms = {
    HS256: { alg: 'sha256' },
    HS384: { alg: 'sha384' },
    HS512: { alg: 'sha512' },
};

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

const verifyToken = (token, secret) => {
    const parts = token.split('.');

    if (parts.length != 3) {
        throw new Error("Invalid token");
    }

    const header = JSON.parse(base64urlDecoding(parts[0]));
    const payload = JSON.parse(base64urlDecoding(parts[1]));

    if (new Date().getTime() > payload.exp) {
        console.log("Token expired");
        return false;
    }

    const base64UrlHeader = parts[0];
    const base64UrlPayload = parts[1];

    const signature = parts[2];

    const reSignature = getSignature(base64UrlHeader, base64UrlPayload, secret, header.alg);

    return reSignature === signature;
}

const verifyJWSserialization = (token) => {
    const payload = token.payload;

    const signatures = token.signatures;

    for (let i = 0; i < signatures.length; i++) {

        const realToken = signatures[i].protected + '.' + payload + '.' + signatures[i].signature;

        const isTokenVerified = verifyToken(realToken, process.env[signatures[i].header.kid]);

        if (!isTokenVerified) {
            console.log(`Token is not verified for index ${i + 1} in signatures`);
            return false;
        }

        console.log(`Token verified for signature ${i + 1}`)

    }

    return true;
}

module.exports = {
    getSignature,
    verifyToken,
    verifyJWSserialization
}