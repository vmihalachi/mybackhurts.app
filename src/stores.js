export function storeFor({ userAgentData, platform, userAgent }) {
  const os = userAgentData?.platform || platform || "";
  if (/^android/i.test(os)) return "google";
  if (/^win/i.test(os)) return "windows";
  if (/^(mac|iphone|ipad|ipod)/i.test(os)) return "apple";
  // Firefox on Android can report Linux without supplying userAgentData.
  if (!userAgentData?.platform && /\bAndroid\b/i.test(userAgent)) return "google";
  return null;
}
