/***********************************************
 * Camera360 - Response handler
 * Compatible with Shadowrocket / Surge / Egern
 ***********************************************/

const VIP_PURCHASE_PATH = "/api/order/purchase";
const VIP_RECEIPT_PATH = "/api/iap/check-receipt";
const AD_POSITIONS_PATH = "/operational-positions";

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
    const url = (typeof $request !== "undefined" && $request && typeof $request.url === "string")
      ? $request.url
      : "";

    if (url.includes(VIP_PURCHASE_PATH)) {
      obj.data = {
        originalTransactionId: "490001464780901",
        errorCode: 0,
        purchaseTime: 1662685749,
        isTrialPeriod: 1,
        expireTime: 4092599349,
        sandbox: 0,
      };
    } else if (url.includes(VIP_RECEIPT_PATH)) {
      obj.data = {
        sandbox: 0,
        purchaseTime: 1662685749,
        isTrialPeriod: 1,
        originalTransactionId: "490001464780901",
        appleExpireTime: 4092599349,
        productId: "vip_yearly_3daysfree",
        appleVip: 1,
        expireTime: 4092599349,
        giftVip: 1,
        operationVip: 1,
        errorCode: 0,
      };
    } else if (url.includes(AD_POSITIONS_PATH)) {
      obj.Boot = [];
    }

    $done({ body: JSON.stringify(obj) });
  }
}
