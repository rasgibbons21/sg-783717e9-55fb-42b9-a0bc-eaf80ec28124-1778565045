import type { AppId } from "@/lib/apps";

/**
 * The opening flower: when an installed app starts, its pansy blooms petal by petal on the app's
 * colour, then clears to the page. It plays once per launch, never in an ordinary browser tab and
 * never when the phone asks for reduced motion. Petals and colours match public/brand/<app>-icon.svg.
 */
interface IntroLook {
  ground: string;
  top: string;
  side: string;
  bottom: string;
  /** What sits in the middle of the flower, as SVG. */
  heart: string;
}

const LOOKS: Record<AppId, IntroLook> = {
  main: { ground: "#4A2C86", top: "#B79BEB", side: "#FFFFFF", bottom: "#FFD24D", heart: '<circle r="32" fill="#FF6B4A"/>' },
  money: {
    ground: "#0E5A4A",
    top: "#8FE0B8",
    side: "#FFFFFF",
    bottom: "#FFFFFF",
    heart:
      '<circle r="76" fill="#FFD24D"/><circle r="52" fill="none" stroke="#0E5A4A" stroke-width="9"/><path d="M0 -26V26" stroke="#0E5A4A" stroke-width="15" stroke-linecap="round"/>',
  },
  income: { ground: "#FF6B4A", top: "#FFD24D", side: "#FFFFFF", bottom: "#FFFFFF", heart: '<circle r="42" fill="#0E5A4A"/>' },
  invest: {
    ground: "#FFD24D",
    top: "#FF6B4A",
    side: "#0E5A4A",
    bottom: "#0E5A4A",
    heart:
      '<circle r="76" fill="#FFFFFF"/><g fill="none" stroke="#0E5A4A" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"><path d="M-42 28L-14 -2L8 16L40 -24"/><path d="M14 -26H42V2"/></g>',
  },
};

const TOP = "M-6 -8C-70 -24 -150 -78 -136 -150C-124 -206 -44 -218 -6 -168C16 -138 18 -62 -6 -8Z";
const SIDE = "M-8 0C-40 -58 -128 -96 -178 -58C-222 -22 -204 58 -146 74C-92 88 -34 48 -8 0Z";
const BOTTOM = "M0 4C-54 20 -122 66 -112 128C-102 184 -40 194 0 160C40 194 102 184 112 128C122 66 54 20 0 4Z";

const CSS = `
#bloom-intro{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;pointer-events:none;animation:bi-out .4s ease-in 1.7s forwards}
#bloom-intro svg{width:min(58vw,260px);height:auto;overflow:visible;animation:bi-turn 1.5s cubic-bezier(.2,.8,.2,1) both}
#bloom-intro .bi{transform-origin:0 0;transform-box:view-box;animation:bi-open .75s cubic-bezier(.2,1.35,.4,1) both}
@keyframes bi-open{from{transform:scale(0) rotate(-28deg)}to{transform:none}}
@keyframes bi-turn{from{transform:rotate(-18deg)}to{transform:none}}
@keyframes bi-out{to{opacity:0;transform:scale(1.06)}}`;

export function introMarkup(app: AppId): string {
  const c = LOOKS[app];
  const petal = (d: string, fill: string, delay: number, mirror = false) =>
    `<g class="bi" style="animation-delay:${delay}s"><path d="${d}" fill="${fill}" stroke="${c.ground}" stroke-width="12" stroke-linejoin="round"${mirror ? ' transform="scale(-1 1)"' : ""}/></g>`;
  return (
    `<style>${CSS}</style><svg viewBox="-230 -230 460 460" aria-hidden="true">` +
    petal(TOP, c.top, 0.1) +
    petal(TOP, c.top, 0.22, true) +
    petal(SIDE, c.side, 0.34) +
    petal(SIDE, c.side, 0.46, true) +
    petal(BOTTOM, c.bottom, 0.58) +
    `<g class="bi" style="animation-delay:.75s">${c.heart}</g></svg>`
  );
}

const APPS: AppId[] = ["main", "money", "income", "invest"];
const DATA = Object.fromEntries(APPS.map((app) => [app, { ground: LOOKS[app].ground, html: introMarkup(app) }]));

/** Runs inline at the top of <body>. Android opens the page with an android-app:// referrer, or as a standalone window. */
export const BLOOM_INTRO_SCRIPT = `(function(){try{
var m=function(q){return window.matchMedia&&matchMedia(q).matches};
if(!(m("(display-mode: standalone)")||m("(display-mode: fullscreen)")||document.referrer.indexOf("android-app://app.shebloomswealth")===0))return;
if(sessionStorage.getItem("bloomIntro"))return;sessionStorage.setItem("bloomIntro","1");
if(m("(prefers-reduced-motion: reduce)"))return;
var apps=${JSON.stringify(DATA).replace(/</g, "\\u003c")};
var h=location.hostname.split(".")[0],k=(document.cookie.match(/(?:^|; )sbw_app=(\\w+)/)||[])[1];
var a=apps[h]||apps[k]||apps.main,d=document.createElement("div");
d.id="bloom-intro";d.style.background=a.ground;d.innerHTML=a.html;document.body.appendChild(d);
setTimeout(function(){d.remove()},2200);
}catch(e){}})();`;
