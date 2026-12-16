export interface InspectionDetails {
  source: "instagram_inapp" | "instagram_link" | "whatsapp" | "facebook" | "direct" | "other";
  sourceLabel: string;
  isInAppBrowser: boolean;
  browserName: string;
  osName: string;
  deviceType: "Mobile" | "Tablet" | "Desktop";
  hasFbclid: boolean;
  hasIgsh: boolean;
  detectedParams: Record<string, string>;
  sanitizedUserAgent: string;
}

export function inspectRequestMetadata(params: {
  userAgent: string;
  referer?: string | null;
  searchParams?: Record<string, string | string[] | undefined>;
}): InspectionDetails {
  const ua = (params.userAgent || "Unknown").slice(0, 255);
  const referer = (params.referer || "").toLowerCase();
  const rawParams = params.searchParams || {};

  const detectedParams: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawParams)) {
    if (typeof v === "string" && v.length > 0) {
      detectedParams[k] = v.length > 48 ? `${v.slice(0, 48)}…` : v;
    } else if (Array.isArray(v) && typeof v[0] === "string") {
      detectedParams[k] = v[0].length > 48 ? `${v[0].slice(0, 48)}…` : v[0];
    }
  }

  const hasFbclid = Boolean(detectedParams.fbclid);
  const hasIgsh = Boolean(detectedParams.igsh || detectedParams.igshid);
  const isInstagramUA = /instagram/i.test(ua);
  const isFacebookUA = /fban|fbav|fb_iab/i.test(ua);
  const isWhatsAppUA = /whatsapp/i.test(ua);
  const isTikTokUA = /tiktok|musical_ly|bytedance/i.test(ua);
  const isSnapchatUA = /snapchat/i.test(ua);

  const isInAppBrowser =
    isInstagramUA || isFacebookUA || isWhatsAppUA || isTikTokUA || isSnapchatUA;

  let source: InspectionDetails["source"] = "direct";
  let sourceLabel = "Direct Link Visit";

  if (isInstagramUA) {
    source = "instagram_inapp";
    sourceLabel = "Instagram In-App Browser";
  } else if (hasIgsh || referer.includes("instagram.com") || detectedParams.utm_source === "ig") {
    source = "instagram_link";
    sourceLabel = "Instagram Shared Link";
  } else if (hasFbclid && referer.includes("l.instagram")) {
    source = "instagram_link";
    sourceLabel = "Instagram Story / Bio Link";
  } else if (isWhatsAppUA || referer.includes("whatsapp") || detectedParams.utm_source === "whatsapp") {
    source = "whatsapp";
    sourceLabel = "WhatsApp Share";
  } else if (isFacebookUA || hasFbclid || referer.includes("facebook.com")) {
    source = "facebook";
    sourceLabel = "Meta / Instagram Referral (fbclid)";
  } else if (referer && !referer.includes("localhost")) {
    source = "other";
    sourceLabel = "External Referral Link";
  }

  let browserName = "Standard Browser";
  if (isInstagramUA) browserName = "Instagram WebView";
  else if (isFacebookUA) browserName = "Meta In-App WebView";
  else if (/edg/i.test(ua)) browserName = "Microsoft Edge";
  else if (/chrome|crios/i.test(ua) && !/opr/i.test(ua)) browserName = "Google Chrome";
  else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) browserName = "Apple Safari";
  else if (/firefox|fxios/i.test(ua)) browserName = "Mozilla Firefox";
  else if (/opr|opera/i.test(ua)) browserName = "Opera";

  let osName = "Unknown OS";
  if (/iphone|ipad|ipod/i.test(ua)) osName = "iOS";
  else if (/android/i.test(ua)) osName = "Android";
  else if (/mac os x|macintosh/i.test(ua)) osName = "macOS";
  else if (/windows/i.test(ua)) osName = "Windows";
  else if (/linux/i.test(ua)) osName = "Linux";

  let deviceType: InspectionDetails["deviceType"] = "Desktop";
  if (/ipad|tablet/i.test(ua)) deviceType = "Tablet";
  else if (/mobile|iphone|android/i.test(ua)) deviceType = "Mobile";

  return {
    source,
    sourceLabel,
    isInAppBrowser,
    browserName,
    osName,
    deviceType,
    hasFbclid,
    hasIgsh,
    detectedParams,
    sanitizedUserAgent: ua,
  };
}

export function inspectUrlString(rawUrl: string): {
  valid: boolean;
  host: string;
  pathname: string;
  extractedCode: string | null;
  params: Array<{ key: string; value: string; note: string }>;
  detectedSource: string;
} {
  try {
    const trimmed = rawUrl.trim();
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    const params: Array<{ key: string; value: string; note: string }> = [];

    let extractedCode: string | null = null;
    const playMatch = parsed.pathname.match(/\/play\/([a-zA-Z0-9_-]+)/);
    const shareMatch = parsed.pathname.match(/\/share\/([a-zA-Z0-9_-]+)/);
    if (playMatch) extractedCode = playMatch[1].toUpperCase();
    else if (shareMatch) extractedCode = shareMatch[1].toUpperCase();

    parsed.searchParams.forEach((value, key) => {
      let note = "Custom query parameter";
      if (key === "id") {
        note = "Quiz share code (Youtest-style short link)";
        if (!extractedCode) extractedCode = value.toUpperCase();
      } else if (key === "q") {
        note = "Link variant / quiz mode flag";
      } else if (key === "fbclid") {
        note = "Meta / Instagram click tracking ID detected";
      } else if (key === "igsh" || key === "igshid") {
        note = "Instagram native share identifier detected";
      } else if (key.startsWith("utm_")) {
        note = "Campaign attribution parameter";
      }
      params.push({
        key,
        value: value.length > 52 ? `${value.slice(0, 52)}…` : value,
        note,
      });
    });

    const hasIg = parsed.searchParams.has("igsh") || parsed.searchParams.has("igshid");
    const hasFb = parsed.searchParams.has("fbclid");
    const detectedSource = hasIg
      ? "Instagram Native Share Link"
      : hasFb
      ? "Instagram / Meta Story Click (fbclid present)"
      : "Clean Direct Quiz Link";

    return {
      valid: true,
      host: parsed.host,
      pathname: parsed.pathname,
      extractedCode,
      params,
      detectedSource,
    };
  } catch {
    return {
      valid: false,
      host: "",
      pathname: "",
      extractedCode: null,
      params: [],
      detectedSource: "Invalid URL format",
    };
  }
}
