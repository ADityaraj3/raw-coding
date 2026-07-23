const { base64urlEncoding, base64urlDecoding } = require('./base64');
const {
    CompactEncrypt,
    compactDecrypt,
    generateSecret
} = require("jose");

(async () => {

    // algo to encrypt content
    const enc = 'A256GCM';

    // algo to encrypt CEK
    const alg = 'A256KW';

    const header = {
        alg: alg,
        enc: enc,
    }

    // Generate a shared AES key.
    //
    // In a real application this key should already exist
    // and be securely shared between both parties.
    //
    // Algorithm = A256KW
    // Key Size = 256 bits

    const sharedKey = await generateSecret(header.alg);

    const payload = {
        userId: 101,
        name: "Aditya Raj",
        role: "Admin",
        permissions: [
            "read",
            "write",
            "delete"
        ]
    };

    // Convert JSON into bytes

    const encoder = new TextEncoder();

    const payloadBytes =
        encoder.encode(
            JSON.stringify(payload)
        );

    // Encrypt

    const jweToken = await new CompactEncrypt(payloadBytes).setProtectedHeader(header).encrypt(sharedKey);

    /**
     * 
     * What does this do?
     * 
     * function encrypt(payload) {
     
        Generate a random CEK
      
        const CEK = randomBytes(32);
    
        Generate a random IV
    
        const IV = randomBytes(12);
    
        Encrypt the payload
    
        const {
            ciphertext,
            authenticationTag
        } = AES256_GCM.encrypt(
            payload,
            CEK,
            IV
        );
    
        Wrap the CEK
    
        const wrappedCEK =
            AES_Key_Wrap(
                sharedKey,
                CEK
            );
    
        Create protected header
    
        const header = {
            alg: "A256KW",
            enc: "A256GCM"
        };
    
        Return Compact JWE
        
    
        return [
            Base64URL(header),
            Base64URL(wrappedCEK),
            Base64URL(IV),
            Base64URL(ciphertext),
            Base64URL(authenticationTag)
        ].join(".");
    }
     */

    console.log("\nGenerated JWE:\n");

    console.log(jweToken);

    console.log("\n---------------------------------\n");

    // Receiver decrypts //

    const { plaintext, protectedHeader } =
        await compactDecrypt(
            jweToken,
            sharedKey
        );

    /**
     * What happens here?
     * 
     function decrypt(token) {
    
        Split token
    
        const [
            header,
            wrappedCEK,
            iv,
            ciphertext,
            authenticationTag
        ] = token.split(".");
    
        Decode header
    
        const parsedHeader =
            Base64URLDecode(header);
    
        Unwrap CEK
    
        const CEK =
            AES_Key_Unwrap(
                sharedKey,
                wrappedCEK
            );
    
        Decrypt payload
    
        const payload =
            AES256_GCM.decrypt(
                ciphertext,
                CEK,
                iv,
                authenticationTag
            );
    
        return JSON.parse(payload);
    }
     */


    // Convert bytes -> JSON

    const decoder = new TextDecoder();

    const json =
        JSON.parse(
            decoder.decode(
                plaintext
            )
        );

    console.log("Protected Header");

    console.log(protectedHeader);

    console.log();

    console.log("Recovered Payload");

    console.log(json);
})();