/***********************************************
 * SODA - Subscription status response handler
 * Compatible with Shadowrocket / Surge / Egern
 ***********************************************/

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
    // Matches original upstream payload structure
    obj.result = {
      products: [
        {
          managed: false,
          status: "CANCELLED",
          startDate: 1688988287000,
          productId: "com.snowcorp.soda.subscribe.oneyear",
          expireDate: 4092599349000,
        },
      ],
      activated: true,
    };

    $done({ body: JSON.stringify(obj) });
  }
}
