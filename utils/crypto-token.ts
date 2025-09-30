import crypto from "crypto";

/**
 * Encrypts a JWT using AES-256-CBC.
 *
 * @param {string} jwt - The JWT to be encrypted.
 * @param {string} secretKey - The 32-byte secret key used for encryption.
 * @returns {string} - The encrypted JWT in base64 format, including the IV.
 */
function encryptJwt(jwt: any, secretKey: any): any {
  if (!secretKey || secretKey.length !== 32) {
    throw new Error("Secret key must be 32 bytes.");
  }

  // Generate a random initialization vector (IV) (16 bytes)
  const iv = crypto.randomBytes(16);

  // Create a cipher instance
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    Buffer.from(secretKey),
    iv,
  );

  // Encrypt the JWT
  let encrypted = cipher.update(jwt, "utf8", "base64");
  encrypted += cipher.final("base64");

  // Combine IV and encrypted data for transmission
  const encryptedPayload = iv.toString("base64") + ":" + encrypted;

  return encryptedPayload;
}
export const getCryptoSecret = async () => {
  const jwt = JSON.stringify({
    iat: Math.floor(Date.now() / 1000),
    data: Date.now(),
  });
  const secretKey = process.env.ROC_AUTH_APP_SECRET; // Generate a 32-byte key
// console.log("secretKey", secretKey);
  // const secretKey = crypto.randomBytes(32).toString('hex').slice(0, 32); // Generate a 32-byte key
  try {
    // Encrypt the JWT
    const encryptedJwt = await encryptJwt(jwt, secretKey);
    // console.log('Encrypted JWT:', encryptedJwt);
    return encryptedJwt;
    // Decrypt the JWT
    // const decryptedJwt = decryptJwt(encryptedJwt, secretKey!);
    // console.log('Decrypted JWT:', decryptedJwt);

    // // Verify that the original JWT matches the decrypted JWT
    // console.log('Is JWT matching:', jwt === decryptedJwt);
  } catch (error: any) {
    console.error("Error:", error.message);
  }
};
