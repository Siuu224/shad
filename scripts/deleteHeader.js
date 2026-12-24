/***********************************************
 * deleteHeader - Remove ETag header for RevenueCat requests
 * Compatible with Shadowrocket / Surge / Egern
 ***********************************************/

const TARGET_HEADER = "x-revenuecat-etag";

const headers = ($request && $request.headers) ? Object.assign({}, $request.headers) : {};

for (const key of Object.keys(headers)) {
  if (key.toLowerCase() === TARGET_HEADER) {
    delete headers[key];
  }
}

$done({ headers });
