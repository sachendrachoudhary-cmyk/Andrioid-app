import { NextRequest, NextResponse } from "next/server";
import { getRazorpayPublicKey } from "@/lib/server/razorpay";

export const dynamic = "force-dynamic";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonForScript(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const orderId = (sp.get("orderId") || "").trim();
  const amount = Math.max(100, Number(sp.get("amount") || "70000"));
  const currency = (sp.get("currency") || "INR").trim().toUpperCase();
  const keyId = (sp.get("keyId") || getRazorpayPublicKey()).trim();
  const studentName = (sp.get("name") || "GYAVU Student").trim().slice(0, 80);
  const email = (sp.get("email") || "").trim().slice(0, 120);
  const phone = (sp.get("phone") || "").trim().slice(0, 20);
  const description = (
    sp.get("description") || "GYAVU 1:1 Mentorship Session"
  )
    .trim()
    .slice(0, 140);

  const amountDisplay = (amount / 100).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

  const checkoutPayload = {
    key: keyId,
    amount,
    currency,
    name: "GYAVU",
    description,
    order_id: orderId,
    prefill: {
      name: studentName,
      email,
      contact: phone,
    },
    theme: {
      color: "#00B79E",
    },
  };

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
  <title>GYAVU Secure Checkout</title>
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #F7FAF9;
      color: #011338;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .card {
      width: 100%;
      max-width: 420px;
      background: #FFFFFF;
      border: 1px solid #DCE8E4;
      border-radius: 20px;
      padding: 28px 24px;
      box-shadow: 0 12px 32px -12px rgba(1, 19, 56, 0.08);
    }
    .brand {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    .wordmark {
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #011338;
    }
    .badge {
      font-size: 11px;
      font-weight: 600;
      color: #007E6D;
      background: #E6F8F5;
      border: 1px solid #BFECE4;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .title {
      font-size: 18px;
      font-weight: 700;
      margin: 0 0 6px;
    }
    .desc {
      font-size: 13px;
      color: #4A5B6E;
      margin: 0 0 20px;
      line-height: 1.5;
    }
    .summary {
      background: #F7FAF9;
      border: 1px solid #DCE8E4;
      border-radius: 14px;
      padding: 14px 16px;
      margin-bottom: 20px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      margin-bottom: 8px;
    }
    .row:last-child { margin-bottom: 0; }
    .label { color: #586A7D; }
    .value { font-weight: 600; color: #011338; }
    .amount { font-size: 18px; font-weight: 800; color: #009984; }
    .btn {
      width: 100%;
      border: none;
      border-radius: 12px;
      background: #00B79E;
      color: #FFFFFF;
      font-size: 15px;
      font-weight: 700;
      padding: 14px 18px;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .btn:hover { background: #009984; }
    .btn-ghost {
      width: 100%;
      margin-top: 10px;
      border: 1px solid #DCE8E4;
      border-radius: 12px;
      background: #FFFFFF;
      color: #4A5B6E;
      font-size: 13px;
      font-weight: 600;
      padding: 11px 16px;
      cursor: pointer;
    }
    .status {
      margin-top: 14px;
      font-size: 12px;
      color: #586A7D;
      text-align: center;
      min-height: 18px;
    }
  </style>
</head>
<body>
  <main class="card">
    <div class="brand">
      <span class="wordmark">GYAVU</span>
      <span class="badge">Razorpay Verified</span>
    </div>
    <h1 class="title">1:1 Academic Mentorship</h1>
    <p class="desc">${escapeHtml(description)}</p>
    <div class="summary">
      <div class="row">
        <span class="label">Student</span>
        <span class="value">${escapeHtml(studentName)}</span>
      </div>
      <div class="row">
        <span class="label">Order ID</span>
        <span class="value">${escapeHtml(orderId || "Missing Order ID")}</span>
      </div>
      <div class="row">
        <span class="label">Total Payable</span>
        <span class="amount">₹${escapeHtml(amountDisplay)}</span>
      </div>
    </div>
    <button id="pay-btn" class="btn" type="button">Proceed to Razorpay Checkout</button>
    <button id="cancel-btn" class="btn-ghost" type="button">Cancel & Return to GYAVU</button>
    <div id="status" class="status">Initializing secure payment gateway…</div>
  </main>

  <script>
    (function () {
      var config = ${safeJsonForScript(checkoutPayload)};
      var statusEl = document.getElementById("status");
      var payBtn = document.getElementById("pay-btn");
      var cancelBtn = document.getElementById("cancel-btn");

      function notifyApp(payload) {
        var serialized = JSON.stringify(payload);
        try {
          if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === "function") {
            window.ReactNativeWebView.postMessage(serialized);
          }
        } catch (e) {}
        try {
          if (window.parent && window.parent !== window) {
            window.parent.postMessage(payload, "*");
          }
        } catch (e) {}
      }

      function openCheckout() {
        if (!config.key || !config.order_id) {
          statusEl.textContent = "Missing Razorpay key or order ID.";
          notifyApp({ type: "PAYMENT_ERROR", error: "Missing key or order_id" });
          return;
        }
        if (typeof window.Razorpay !== "function") {
          statusEl.textContent = "Razorpay SDK failed to load. Check internet connection.";
          return;
        }
        statusEl.textContent = "Opening Razorpay checkout…";
        var rzp = new window.Razorpay({
          key: config.key,
          amount: config.amount,
          currency: config.currency,
          name: config.name,
          description: config.description,
          order_id: config.order_id,
          prefill: config.prefill,
          theme: config.theme,
          handler: function (response) {
            statusEl.textContent = "Payment received! Verifying booking…";
            notifyApp({
              type: "PAYMENT_SUCCESS",
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
          },
          modal: {
            ondismiss: function () {
              statusEl.textContent = "Checkout closed. Tap Proceed to try again.";
              notifyApp({ type: "PAYMENT_DISMISSED", order_id: config.order_id });
            }
          }
        });
        rzp.on("payment.failed", function (resp) {
          var msg = (resp && resp.error && resp.error.description) || "Payment failed";
          statusEl.textContent = msg;
          notifyApp({
            type: "PAYMENT_FAILED",
            error: msg,
            code: resp && resp.error ? resp.error.code : "FAILED",
            order_id: config.order_id
          });
        });
        rzp.open();
      }

      payBtn.addEventListener("click", openCheckout);
      cancelBtn.addEventListener("click", function () {
        notifyApp({ type: "PAYMENT_CANCELLED", order_id: config.order_id });
      });

      window.addEventListener("load", function () {
        setTimeout(openCheckout, 350);
      });
    })();
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
