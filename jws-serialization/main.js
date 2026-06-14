const { base64urlEncoding } = require('./base64');
const crypto = require('./crypto')
require('dotenv').config();

const payload = {
    "sub": "Her",
    "name": "HIM",
    "admin": true,
    "iat": 1516239022
}

const addSignature = (
  token,
  header,
  headerKey
) => {
    console.log("header", header)
  const protectedHeader = base64urlEncoding(
    header
  );

  const signature = crypto.getSignature(
    protectedHeader,
    token.payload,
    process.env[headerKey],
    header.alg
  );

  token.signatures.push({
    protected: protectedHeader,
    header: {
      kid: headerKey,
    },
    signature,
  });

  return token;
};

const createToken = (payload) => ({
  payload: base64urlEncoding(payload),
  signatures: [],
});


const header1 = {
    alg: 'HS256',
    type: 'JWT'
}

const header2 = {
    alg: 'HS384',
    type: 'JWT'
}

const header3 = {
    alg: 'HS512',
    type: 'JWT'
}

let token = createToken(payload);

token = addSignature(token, header1, 'SERVER_1_SECRET');
token = addSignature(token, header2, 'SERVER_2_SECRET');
token = addSignature(token, header3, 'SERVER_3_SECRET');

console.log(JSON.stringify(token, null, 2));

const isTokenVerified = crypto.verifyJWSserialization(token);

console.log("isTokenVerified: ", isTokenVerified)

return token;