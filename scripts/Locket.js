/***********************************************
 * Locket Gold - Dynamic RevenueCat entitlement mapper (with 24h cache)
 * Compatible with Shadowrocket / Surge / Egern
 ***********************************************/

const MAPPING_URL = "https://api.revenuecat.com/v1/product_entitlement_mapping";
const PURCHASE_DATE = "2024-07-26T01:01:01Z";
const EXPIRES_DATE = "2099-12-31T23:59:59Z";
const CACHE_TTL_MS = 86400 * 1000;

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

function hashKey(input) {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = ((hash << 5) + hash + input.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

function readCache(key) {
  if (typeof $persistentStore === "undefined" || !$persistentStore || typeof $persistentStore.read !== "function") {
    return null;
  }
  try {
    const raw = $persistentStore.read(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.ts !== "number" || !parsed.mapping || typeof parsed.mapping !== "object") {
      return null;
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

function writeCache(key, mapping) {
  if (typeof $persistentStore === "undefined" || !$persistentStore || typeof $persistentStore.write !== "function") {
    return;
  }
  try {
    $persistentStore.write(JSON.stringify({ ts: Date.now(), mapping }), key);
  } catch (_) {
    // Ignore storage write errors and still complete the response.
  }
}

function buildResponseBody(productEntitlementMapping) {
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

  return JSON.stringify(jsonToUpdate);
}

function fallbackDone() {
  if (typeof $response !== "undefined" && $response && typeof $response.body === "string") {
    $done({ body: $response.body });
  } else {
    $done({});
  }
}

const reqHeaders = (typeof $request !== "undefined" && $request) ? $request.headers : {};
const authHeader = getHeader(reqHeaders, "authorization");
const userAgent = getHeader(reqHeaders, "user-agent");
const cacheKey = "rc_entitlement_map_" + hashKey(authHeader);
const cached = readCache(cacheKey);

if (cached && (Date.now() - cached.ts) < CACHE_TTL_MS) {
  $done({ body: buildResponseBody(cached.mapping) });
} else {
  const options = {
    url: MAPPING_URL,
    headers: {
      Authorization: authHeader,
      "X-Platform": "iOS",
      "User-Agent": userAgent,
    },
    timeout: 15,
  };

  $httpClient.get(options, function (error, newResponse, data) {
    if (error || !data || (newResponse && newResponse.status >= 400)) {
      if (cached) {
        $done({ body: buildResponseBody(cached.mapping) });
      } else {
        fallbackDone();
      }
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(data);
    } catch (_) {
      if (cached) {
        $done({ body: buildResponseBody(cached.mapping) });
      } else {
        fallbackDone();
      }
      return;
    }

    const productEntitlementMapping = parsed && parsed.product_entitlement_mapping;
    if (!productEntitlementMapping || typeof productEntitlementMapping !== "object") {
      if (cached) {
        $done({ body: buildResponseBody(cached.mapping) });
      } else {
        fallbackDone();
      }
      return;
    }

    writeCache(cacheKey, productEntitlementMapping);
    $done({ body: buildResponseBody(productEntitlementMapping) });
  });
}
