/***********************************************
 * Locket_Ohoang7 - RevenueCat entitlement response updater
 * Compatible with Shadowrocket / Surge / Egern
 ***********************************************/

const DEFAULT_PRODUCT_ID = "com.ohoang7.premium.yearly";
const PURCHASE_DATE = "2024-07-28T01:04:17Z";
const ORIGINAL_PURCHASE_DATE = "2024-07-28T01:04:18Z";
const EXPIRES_DATE = "2099-12-18T01:04:17Z";

const mapping = {
  "%E8%BD%A6%E7%A5%A8%E7%A5%A8": ["vip+watch_vip"],
  Locket: ["Gold"],
};

function getHeader(headers, name) {
  if (!headers) return "";
  const lower = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === lower) {
      return headers[key] || "";
    }
  }
  return "";
}

const rawBody = (typeof $response !== "undefined" && $response && typeof $response.body === "string")
  ? $response.body
  : "";

if (!rawBody) {
  $done({});
} else {
  let obj;
  try {
    obj = JSON.parse(rawBody);
  } catch (_) {
    $done({ body: rawBody });
    obj = null;
  }

  if (obj && typeof obj === "object") {
    if (!obj.subscriber || typeof obj.subscriber !== "object") {
      obj.subscriber = {};
    }
    if (!obj.subscriber.subscriptions || typeof obj.subscriber.subscriptions !== "object") {
      obj.subscriber.subscriptions = {};
    }
    if (!obj.subscriber.entitlements || typeof obj.subscriber.entitlements !== "object") {
      obj.subscriber.entitlements = {};
    }

    const ua = getHeader(typeof $request !== "undefined" && $request ? $request.headers : {}, "User-Agent");
    const subscription = {
      is_sandbox: false,
      ownership_type: "PURCHASED",
      billing_issues_detected_at: null,
      period_type: "normal",
      expires_date: EXPIRES_DATE,
      grace_period_expires_date: null,
      unsubscribe_detected_at: null,
      original_purchase_date: ORIGINAL_PURCHASE_DATE,
      purchase_date: PURCHASE_DATE,
      store: "app_store",
    };

    const entitlement = {
      grace_period_expires_date: null,
      purchase_date: PURCHASE_DATE,
      product_identifier: DEFAULT_PRODUCT_ID,
      expires_date: EXPIRES_DATE,
    };

    const match = Object.keys(mapping).find((key) => ua.includes(key));
    if (match) {
      const [entitlementKey, productId] = mapping[match];
      const finalProductId = productId || DEFAULT_PRODUCT_ID;
      entitlement.product_identifier = finalProductId;
      obj.subscriber.subscriptions[finalProductId] = subscription;
      obj.subscriber.entitlements[entitlementKey] = entitlement;
    } else {
      obj.subscriber.subscriptions[DEFAULT_PRODUCT_ID] = subscription;
      obj.subscriber.entitlements.pro = entitlement;
    }

    $done({ body: JSON.stringify(obj) });
  }
}
