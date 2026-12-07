(() => {
  const key = "ming_analytics_consent";
  const measurementId = "G-FSEB07L9V5";
  const settingsOnly = document.currentScript?.hasAttribute("data-settings-only");
  const domain = location.hostname === "liminghua.fyi" || location.hostname.endsWith(".liminghua.fyi")
    ? "; Domain=.liminghua.fyi"
    : "";
  const cookieOptions = `Path=/; SameSite=Lax${domain}${location.protocol === "https:" ? "; Secure" : ""}`;
  let loaded = false;

  function choice() {
    const entry = document.cookie.split("; ").find((part) => part.startsWith(`${key}=`));
    return entry ? entry.slice(key.length + 1) : "";
  }

  function save(value) {
    const maxAge = value === "accepted" ? 34560000 : 15552000;
    document.cookie = `${key}=${value}; Max-Age=${maxAge}; ${cookieOptions}`;
  }

  function removeAnalyticsCookies() {
    document.cookie.split(";").forEach((part) => {
      const name = part.trim().split("=")[0];
      if (!/^_ga(?:_|$)/.test(name)) return;
      for (const suffix of ["", "; Domain=.liminghua.fyi", `; Domain=${location.hostname}`]) {
        document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${suffix}`;
      }
    });
  }

  function loadAnalytics() {
    if (loaded || settingsOnly || choice() !== "accepted") return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
  }

  function start() {
    const english = document.documentElement.lang.toLowerCase().startsWith("en") ||
      location.pathname.startsWith("/en/");
    const copy = english ? {
      title: "Your privacy choices",
      text: "With your permission, we use Google Analytics to understand visits and improve these websites. Your choice applies across liminghua.fyi websites.",
      policy: "Privacy notice",
      accept: "Accept analytics",
      reject: "Reject analytics",
      settings: "Privacy settings"
    } : {
      title: "您的隐私选择",
      text: "经您同意，我们使用 Google Analytics 了解访问情况并改进网站。您的选择适用于 liminghua.fyi 下的网站。",
      policy: "隐私说明",
      accept: "同意统计",
      reject: "拒绝统计",
      settings: "Privacy settings"
    };

    const panel = document.createElement("section");
    panel.className = "ming-consent-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", copy.title);
    panel.hidden = true;

    const heading = document.createElement("h2");
    heading.textContent = copy.title;
    const text = document.createElement("p");
    text.textContent = copy.text;
    const link = document.createElement("a");
    link.href = "https://legal.liminghua.fyi/privacy/#website-analytics-en";
    if (!english) link.href = "https://legal.liminghua.fyi/privacy/?lang=zh#website-analytics-zh";
    link.textContent = copy.policy;
    const actions = document.createElement("div");
    actions.className = "ming-consent-actions";
    const reject = document.createElement("button");
    reject.type = "button";
    reject.textContent = copy.reject;
    const accept = document.createElement("button");
    accept.type = "button";
    accept.className = "ming-consent-accept";
    accept.textContent = copy.accept;
    actions.append(reject, accept);
    panel.append(heading, text, link, actions);

    const settings = document.createElement("a");
    settings.href = "#privacy-settings";
    settings.className = "ming-consent-settings";
    settings.textContent = copy.settings;
    settings.addEventListener("click", (event) => {
      event.preventDefault();
      panel.hidden = false;
      heading.focus();
    });
    heading.tabIndex = -1;

    accept.addEventListener("click", () => {
      save("accepted");
      window[`ga-disable-${measurementId}`] = false;
      panel.hidden = true;
      loadAnalytics();
    });
    reject.addEventListener("click", () => {
      const wasLoaded = loaded;
      save("rejected");
      window[`ga-disable-${measurementId}`] = true;
      removeAnalyticsCookies();
      panel.hidden = true;
      if (wasLoaded) location.reload();
    });

    const footer = document.querySelector("footer");
    const settingsSlot = document.querySelector("[data-privacy-settings-slot]") ||
      footer?.querySelector(".footer-links, nav, .links, .foot-in, .footer-inner, div") || footer;
    if (settingsSlot) {
      settingsSlot.append(settings);
    } else {
      const settingsFooter = document.createElement("footer");
      settingsFooter.append(settings);
      document.body.append(settingsFooter);
    }
    const host = document.createElement("ming-consent-dialog");
    const shadow = host.attachShadow({ mode: "open" });
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "/consent.css";
    shadow.append(stylesheet, panel);
    document.body.append(host);
    panel.hidden = choice() === "accepted" || choice() === "rejected";
    if (choice() === "accepted") save("accepted");
    if (!panel.hidden) heading.focus();
    loadAnalytics();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
