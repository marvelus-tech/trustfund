import { SITE_URL } from "@/lib/site";

export async function GET() {
  const script = `(() => {
  const ATTR = "data-ntrust-form";
  function mountInline(el) {
    const slug = el.getAttribute(ATTR);
    if (!slug) return;
  const src = "${SITE_URL}/f/" + encodeURIComponent(slug) + "?embed=1";
    const iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.title = "nTrust form";
    iframe.style.width = el.getAttribute("data-width") || "100%";
    iframe.style.minHeight = el.getAttribute("data-height") || "560px";
    iframe.style.border = "0";
    iframe.setAttribute("loading", "lazy");
    el.innerHTML = "";
    el.appendChild(iframe);
  }
  function openPopup(slug) {
    const w = window.open("${SITE_URL}/f/" + encodeURIComponent(slug) + "?embed=1", "ntrust_form", "width=720,height=840");
    if (w) w.focus();
  }
  function openFullpage(slug) {
    window.location.href = "${SITE_URL}/f/" + encodeURIComponent(slug);
  }
  window.nTrustForms = {
    inline(selector) {
      document.querySelectorAll(selector).forEach(mountInline);
    },
    popup(slug) { openPopup(slug); },
    fullpage(slug) { openFullpage(slug); },
  };
  document.querySelectorAll("[" + ATTR + "]").forEach(mountInline);
})();`;

  return new Response(script, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}