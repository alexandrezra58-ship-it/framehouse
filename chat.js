import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { addDoc, collection, serverTimestamp, query, where, onSnapshot }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { PRODUCTS, money } from "./products.js";

// The shop accepts any offer at or above this share of the listed price.
const MIN_PERCENT = 80;

const form = document.getElementById("chatForm"), select = document.getElementById("product");
const offerEl = document.getElementById("offer"), msgEl = document.getElementById("message");
const statusEl = document.getElementById("status"), history = document.getElementById("history");
const needSignin = document.getElementById("needSignin"), sendBtn = document.getElementById("sendBtn");
let user = null, unsub = null;

PRODUCTS.forEach(p => { const o = document.createElement("option"); o.value = p.id; o.textContent = p.name + " — " + money(p.price); select.append(o); });
const wanted = new URLSearchParams(location.search).get("product");
if (wanted && PRODUCTS.some(p => p.id === wanted)) select.value = wanted;

function shopReply(p, offer) {
  const list = p.price, min = Math.ceil(list * MIN_PERCENT / 100);
  if (offer >= list) return { text: "No need to bargain, " + p.name + " is " + money(list) + ". It is yours at that price. Add it to your cart on the Shop page.", accepted: true };
  if (offer >= min) return { text: "Deal! We accept " + money(offer) + " for " + p.name + ". Please add it to your cart and place your order, and mention this offer.", accepted: true };
  const counter = Math.max(min, Math.round(list * 0.9 / 5) * 5);
  return { text: "Thank you for your offer of " + money(offer) + ". That is a bit low for " + p.name + ". The best we can do is " + money(counter) + ". Would you like to go with that?", accepted: false };
}

function draw(docs) {
  history.textContent = "";
  docs.sort((a, b) => ((a.createdAt && a.createdAt.seconds) || 9e15) - ((b.createdAt && b.createdAt.seconds) || 9e15));
  docs.forEach(d => {
    const b = document.createElement("div"); b.className = "bubble";
    const who = d.from === "shop" ? "Frame House" : "You";
    b.textContent = who + (d.productName ? " (" + d.productName + ")" : "") + ":\n" + d.message + (d.from !== "shop" && d.offer ? "\nOffer: " + money(d.offer) : "");
    history.append(b);
  });
}

onAuthStateChanged(auth, u => {
  user = u; if (unsub) { unsub(); unsub = null; }
  form.hidden = !u; needSignin.hidden = !!u;
  if (!u) { history.textContent = ""; return; }
  const q = query(collection(db, "chats"), where("uid", "==", u.uid));
  unsub = onSnapshot(q, snap => draw(snap.docs.map(x => x.data())),
    e => { statusEl.textContent = "Could not load your messages. Check your Firestore rules."; console.warn(e.code); });
});

form.addEventListener("submit", async ev => {
  ev.preventDefault(); statusEl.textContent = "";
  const p = PRODUCTS.find(x => x.id === select.value), offer = Number(offerEl.value), text = msgEl.value.trim();
  if (!p) return (statusEl.textContent = "Please choose a product.");
  if (!(offer > 0)) return (statusEl.textContent = "Type your offer as a number, for example 100.");
  if (!user) return (statusEl.textContent = "Please sign in first.");
  sendBtn.disabled = true;
  try {
    const base = { uid: user.uid, name: user.displayName || "", email: user.email || "", productId: p.id, productName: p.name, listPrice: p.price };
    await addDoc(collection(db, "chats"), { ...base, from: "customer", offer, message: text || "I would like to buy at my offer.", createdAt: serverTimestamp() });
    const r = shopReply(p, offer);
    await addDoc(collection(db, "chats"), { ...base, from: "shop", offer: 0, message: r.text, accepted: r.accepted, createdAt: serverTimestamp() });
    msgEl.value = ""; statusEl.textContent = "Sent.";
  } catch (e) { statusEl.textContent = "Could not send. Check your internet and Firestore rules."; console.warn(e.code || e.message); }
  sendBtn.disabled = false;
});
