(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
const scriptRel = "modulepreload";
const assetsURL = function(dep, importerUrl) {
  return new URL(dep, importerUrl).href;
};
const seen = {};
const __vitePreload = function preload(baseModule, deps, importerUrl) {
  let promise = Promise.resolve();
  if (deps && deps.length > 0) {
    const links = document.getElementsByTagName("link");
    const cspNonceMeta = document.querySelector(
      "meta[property=csp-nonce]"
    );
    const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
    promise = Promise.allSettled(
      deps.map((dep) => {
        dep = assetsURL(dep, importerUrl);
        if (dep in seen) return;
        seen[dep] = true;
        const isCss = dep.endsWith(".css");
        const cssSelector = isCss ? '[rel="stylesheet"]' : "";
        const isBaseRelative = !!importerUrl;
        if (isBaseRelative) {
          for (let i = links.length - 1; i >= 0; i--) {
            const link2 = links[i];
            if (link2.href === dep && (!isCss || link2.rel === "stylesheet")) {
              return;
            }
          }
        } else if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) {
          return;
        }
        const link = document.createElement("link");
        link.rel = isCss ? "stylesheet" : scriptRel;
        if (!isCss) {
          link.as = "script";
        }
        link.crossOrigin = "";
        link.href = dep;
        if (cspNonce) {
          link.setAttribute("nonce", cspNonce);
        }
        document.head.appendChild(link);
        if (isCss) {
          return new Promise((res, rej) => {
            link.addEventListener("load", res);
            link.addEventListener(
              "error",
              () => rej(new Error(`Unable to preload CSS for ${dep}`))
            );
          });
        }
      })
    );
  }
  function handlePreloadError(err) {
    const e = new Event("vite:preloadError", {
      cancelable: true
    });
    e.payload = err;
    window.dispatchEvent(e);
    if (!e.defaultPrevented) {
      throw err;
    }
  }
  return promise.then((res) => {
    for (const item of res || []) {
      if (item.status !== "rejected") continue;
      handlePreloadError(item.reason);
    }
    return baseModule().catch(handlePreloadError);
  });
};
const R = document.documentElement;
const t = { x: 0, y: 0 };
let raf = 0, gyro = false;
const push = () => {
  raf = 0;
  R.style.setProperty("--tx", t.x.toFixed(3));
  R.style.setProperty("--ty", t.y.toFixed(3));
};
const set = (x, y) => {
  t.x = Math.max(-1, Math.min(1, x));
  t.y = Math.max(-1, Math.min(1, y));
  if (!raf) raf = requestAnimationFrame(push);
};
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    gyro = true;
    set(e.gamma / 30, (e.beta - 45) / 30);
  }, { passive: true });
  addEventListener("pointermove", (e) => {
    if (gyro || e.pointerType !== "mouse") return;
    set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
  }, { passive: true });
  const D = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === "function") addEventListener("pointerdown", () => D.requestPermission().catch(() => {
  }), { once: true });
}
if (window.__WF_SHELL) {
  const go = () => {
    document.getElementById("boot")?.remove();
    const app = document.getElementById("app");
    if (app) app.remove();
    const q = location.search ? location.search + "&pcf=1" : "?pcf=1";
    const f = document.createElement("div");
    f.className = "pcframe";
    f.innerHTML = `<iframe src="${location.pathname + q + location.hash}" title="WD FUTSAL" allow="clipboard-write; web-share; notifications"></iframe>`;
    document.body.appendChild(f);
    const ifr = f.firstChild;
    ifr.addEventListener("load", () => {
      try {
        document.title = ifr.contentDocument.title;
      } catch {
      }
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go);
  else go();
} else __vitePreload(() => import("./_virtual_wf-app-C4tRvBRH.js"), true ? [] : void 0, import.meta.url);
export {
  __vitePreload as _
};
