// To convert from base64 to base64url we need to remove the + with -, / with _ and remove =
const toBase64urlFromBase64 = (str) => {
    return str.
        replace(/\+/g,'-').
        replace(/\//g,'_').
        replace(/=/g,'');
}

/*
To convert from base64url to base64 we will reverse the - and _ to + and / and check the
length of the string, if it is divisible by 4 or not, if not then we will make it divisble by 4 by adding the missing "=".
*/
const toBase64FromBase64url = (str) => {
    const padding = str.length % 4;
    return `${str}${padding === 2 ? '==' : ''}${padding === 3 ? '=' : ''}`
        .replace('-', '+')
        .replace('_', '/');
}

const base64urlEncoding = (str) => {
    return toBase64urlFromBase64(Buffer.from(JSON.stringify(str),'utf8').toString("base64"));
}

const base64urlDecoding = (str) => {
    return Buffer.from(toBase64FromBase64url(str),'base64').toString('utf8');
}

module.exports = {
    base64urlDecoding,
    base64urlEncoding
}