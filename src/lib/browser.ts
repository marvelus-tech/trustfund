export function isMobileUserAgent(userAgent: string): boolean {
  return /iPhone|iPad|Android|Mobile/i.test(userAgent);
}

/** Whether the user agent can start a screen-and-mic recording session. */
export function canStartDesktopRecording(userAgent: string): {
  ok: boolean;
  reason?: string;
} {
  const ua = userAgent;
  if (isMobileUserAgent(ua)) {
    return {
      ok: false,
      reason: "Recorded sessions need a desktop browser with screen share and microphone.",
    };
  }

  const isSafari =
    /Safari\//i.test(ua) &&
    !/Chrome\//i.test(ua) &&
    !/Chromium\//i.test(ua) &&
    !/Edg\//i.test(ua);
  if (isSafari) {
    return {
      ok: false,
      reason:
        "Safari is not supported for recording yet. Use a Chromium desktop browser.",
    };
  }

  const isChromium =
    (/Chrome\//i.test(ua) || /Chromium\//i.test(ua)) &&
    !/Edg\//i.test(ua) &&
    !/OPR\//i.test(ua);
  if (!isChromium) {
    return {
      ok: false,
      reason:
        "Recorded sessions require a Chromium desktop browser. Other desktop browsers are planned next.",
    };
  }

  return { ok: true };
}

/** @deprecated Use canStartDesktopRecording for session start; feed browsing does not gate. */
export function isSupportedTesterBrowser(userAgent: string): {
  ok: boolean;
  reason?: string;
} {
  return canStartDesktopRecording(userAgent);
}

export function parseChromeMajorVersion(userAgent: string): number | null {
  const match = userAgent.match(/Chrome\/(\d+)/);
  if (!match) return null;
  return Number.parseInt(match[1], 10);
}