/***********************************************
 * Locket Gold - Dynamic RevenueCat entitlement mapper
 * Compatible with Shadowrocket / Surge / Egern
 ***********************************************/

const MAPPING_URL = "https://api.revenuecat.com/v1/product_entitlement_mapping";
const PURCHASE_DATE = "2024-07-26T01:01:01Z";
const EXPIRES_DATE = "2099-12-31T23:59:59Z";

function getHeader(headers, name) {
  if (!headers) return "";
  const lower = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === lower) {
      return headers[key];
    }
  }
  return "";
}

function fallbackDone() {
  if (typeof $response !== "undefined" && $response && typeof $response.body === "string") {
    $done({ body: $response.body });
  } else {
    $done({});
  }
}

const reqHeaders = (typeof $request !== "undefined" && $request) ? $request.headers : {};
const options = {
  url: MAPPING_URL,
  headers: {
    Authorization: getHeader(reqHeaders, "authorization"),
    "X-Platform": "iOS",
    "User-Agent": getHeader(reqHeaders, "user-agent"),
  },
  timeout: 15,
};

$httpClient.get(options, function (error, newResponse, data) {
  if (error || !data || (newResponse && newResponse.status >= 400)) {
    fallbackDone();
    return;
  }

  let parsed;
  try {
    parsed = JSON.parse(data);
  } catch (_) {
    fallbackDone();
    return;
  }

  const productEntitlementMapping = parsed && parsed.product_entitlement_mapping;
  if (!productEntitlementMapping || typeof productEntitlementMapping !== "object") {
    fallbackDone();
    return;
  }

  const jsonToUpdate = {
    request_date_ms: 1704070861000,
    request_date: PURCHASE_DATE,
    subscriber: {
      first_seen: PURCHASE_DATE,
      original_application_version: "9692",
      last_seen: PURCHASE_DATE,
      other_purchases: {},
      management_url: null,
      subscriptions: {},
      entitlements: {},
      original_purchase_date: PURCHASE_DATE,
      original_app_user_id: "70B24288-83C4-4035-B001-573285B21AE2",
      non_subscriptions: {},
    },
  };

  for (const productInfo of Object.values(productEntitlementMapping)) {
    if (!productInfo || !productInfo.product_identifier || !Array.isArray(productInfo.entitlements)) {
      continue;
    }

    const productIdentifier = productInfo.product_identifier;
    for (const entitlement of productInfo.entitlements) {
      jsonToUpdate.subscriber.entitlements[entitlement] = {
        purchase_date: PURCHASE_DATE,
        original_purchase_date: PURCHASE_DATE,
        expires_date: EXPIRES_DATE,
        is_sandbox: false,
        ownership_type: "PURCHASED",
        store: "app_store",
        product_identifier: productIdentifier,
      };

      jsonToUpdate.subscriber.subscriptions[productIdentifier] = {
        expires_date: EXPIRES_DATE,
        original_purchase_date: PURCHASE_DATE,
        purchase_date: PURCHASE_DATE,
        is_sandbox: false,
        ownership_type: "PURCHASED",
        store: "app_store",
      };
    }
  }

  const body = JSON.stringify(jsonToUpdate);
  $done({ body });
});
