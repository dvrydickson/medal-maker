// medal.js //

const OPTIONS = {
  ribbon: [
    "assets/ribbon-1.png",
    "assets/ribbon-2.png",
    "assets/ribbon-3.png",
    "assets/ribbon-4.png",
    "assets/ribbon-5.png",
    "assets/ribbon-6.png",
    "assets/ribbon-7.png",
  ],
  obverse: [
    { src: "assets/obverse-1.png", textColor: "#000521" },
    { src: "assets/obverse-13.png", textColor: "#000521" },
    { src: "assets/obverse-4.png", textColor: "#000521" },
    { src: "assets/obverse-10.png", textColor: "#000521" },
    { src: "assets/obverse-7.png", textColor: "#000521" },
    { src: "assets/obverse-2.png", textColor: "#000521" },
    { src: "assets/obverse-14.png", textColor: "#000521" },
    { src: "assets/obverse-5.png", textColor: "#000521" },
    { src: "assets/obverse-11.png", textColor: "#000521" },
    { src: "assets/obverse-8.png", textColor: "#000521" },
    { src: "assets/obverse-3.png", textColor: "#ffffff" },
    { src: "assets/obverse-15.png", textColor: "#ffffff" },
    { src: "assets/obverse-6.png", textColor: "#ffffff" },
    { src: "assets/obverse-12.png", textColor: "#ffffff" },
    { src: "assets/obverse-9.png", textColor: "#ffffff" },
  ],
  decoration: [
    null,
    "assets/decoration-3.png",
    "assets/decoration-4.png",
    "assets/decoration-7.png",
    "assets/decoration-5.png",
    "assets/decoration-9.png",
    "assets/decoration-1.png",
    "assets/decoration-6.png",
    "assets/decoration-2.png",
    "assets/decoration-8.png",
    "assets/decoration-10.png",
    "assets/decoration-11.png",
  ],
};

const MAX_TEXT_LENGTH = 35;
const MAX_NAME_LENGTH = 30;

 
function clampIndex(value, list) {
  const n = parseInt(value, 10);
  if (Number.isNaN(n) || n < 0 || n >= list.length) return 0;
  return n;
}
 
const SCRAMBLE_KEY = "change-this-to-any-random-phrase";
 
function toBase64Url(bytes) {
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
 
function fromBase64Url(str) {
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  while (str.length % 4) str += "=";
  return Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
}
 
function xorBytes(bytes) {
  const key = new TextEncoder().encode(SCRAMBLE_KEY);
  return bytes.map((b, i) => b ^ key[i % key.length]);
}
 
function encodeState(state) {
  const plain = JSON.stringify([
    state.ribbon,
    state.obverse,
    state.decoration,
    state.text,
    state.recipient,
    state.sender,
  ]);
  return toBase64Url(xorBytes(new TextEncoder().encode(plain)));
}
 
function decodeState(code) {
  const plain = new TextDecoder().decode(xorBytes(fromBase64Url(code)));
  const [r, o, d, text, recipient, sender] = JSON.parse(plain);
  return {
    ribbon: clampIndex(r, OPTIONS.ribbon),
    obverse: clampIndex(o, OPTIONS.obverse),
    decoration: clampIndex(d, OPTIONS.decoration),
    text: String(text || "").slice(0, MAX_TEXT_LENGTH),
    recipient: String(recipient || "").slice(0, MAX_NAME_LENGTH),
    sender: String(sender || "").slice(0, MAX_NAME_LENGTH),
  };
}
 
function stateFromParams(params) {
  const code = params.get("m");
  if (code) {
    try {
      return decodeState(code);
    } catch (e) {
    }
  }
  return { ribbon: 0, obverse: 0, decoration: 0, text: "", recipient: "", sender: "" };
}
 
function paramsFromState(state) {
  const params = new URLSearchParams();
  params.set("m", encodeState(state));
  return params;
}
 
function renderMedal(root, state) {
  const ribbonImg = root.querySelector(".medal-ribbon");
  const obverseImg = root.querySelector(".medal-obverse");
  const decoImg = root.querySelector(".medal-decoration");
  const textEl = root.querySelector(".medal-text");
 
  ribbonImg.src = OPTIONS.ribbon[state.ribbon];
 
  const obverse = OPTIONS.obverse[state.obverse];
  obverseImg.src = obverse.src;
  textEl.style.color = obverse.textColor;
 
  const deco = OPTIONS.decoration[state.decoration];
  if (deco) {
    decoImg.src = deco;
    decoImg.style.display = "";
  } else {
    decoImg.removeAttribute("src");
    decoImg.style.display = "none";
  }
 
  textEl.textContent = state.text;
}
 