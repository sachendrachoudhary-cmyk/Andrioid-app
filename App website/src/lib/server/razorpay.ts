import crypto from "crypto";
import Razorpay from "razorpay";

export function getRazorpayPublicKey(): string {
  return (
    process.env.RAZORPAY_KEY_ID?.trim() ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    ""
  );
}

function getRazorpaySecret(): string {
  return process.env.RAZORPAY_KEY_SECRET?.trim() || "";
}

export function isRazorpayConfigured(): boolean {
  const keyId = getRazorpayPublicKey();
  const keySecret = getRazorpaySecret();
  return Boolean(
    keyId &&
      keySecret &&
      !keyId.includes("your_razorpay") &&
      !keySecret.includes("your_razorpay")
  );
}

export function getRazorpayClient(): Razorpay {
  const key_id = getRazorpayPublicKey();
  const key_secret = getRazorpaySecret();
  if (!key_id || !key_secret) {
    throw new Error(
      "Razorpay server credentials are missing. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
    );
  }
  return new Razorpay({
    key_id,
    key_secret,
  });
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const keySecret = getRazorpaySecret();
  if (!keySecret || !orderId || !paymentId || !signature) {
    return false;
  }
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
