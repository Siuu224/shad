/***********************************************
 * SNOW / Epik - Subscription status response handler
 * Compatible with Shadowrocket / Surge / Egern
 ***********************************************/

const EXPIRE_DATE_MS = 4092599349000;

const PRODUCTS = {
  "iphoneapp.epik": "com.snowcorp.epik.subscribe.plan.oneyear",
  "iphoneapp.snow": "com.campmobile.snow.subscribe.oneyear",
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
    const reqHeaders = (typeof $request !== "undefined" && $request) ? $request.headers : {};
    const uaLower = getHeader(reqHeaders, "User-Agent").toLowerCase();
    const matchedPrefix = Object.keys(PRODUCTS).find((prefix) => uaLower.startsWith(prefix));

    if (matchedPrefix) {
      const now = Date.now();
      const entry = {
        managed: true,
        status: "ACTIVE",
        startDate: now,
        productId: PRODUCTS[matchedPrefix],
        expireDate: EXPIRE_DATE_MS,
      };
      obj.result = {
        products: [entry],
        tickets: [Object.assign({}, entry)],
        activated: true,
      };
    }

    $done({ body: JSON.stringify(obj) });
  }
}
