import { PRODUCTS, CATEGORIES, money } from "./products.js";

const grid = document.getElementById("grid"), tabs = document.getElementById("tabs");
const cartEl = document.getElementById("cart"), itemsEl = document.getElementById("cartItems");
const totalEl = document.getElementById("cartTotal"), countEl = document.getElementById("cartCount");
const noteEl = document.getElementById("cartNote");
let cart = {}, current = "all";

try { cart = JSON.parse(localStorage.getItem("fh_cart") || "{}"); } catch (e) { cart = {}; }
const save = () => { try { localStorage.setItem("fh_cart", JSON.stringify(cart)); } catch (e) {} };
const find = id => PRODUCTS.find(p => p.id === id);

function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }

function drawTabs() {
  tabs.textContent = "";
  CATEGORIES.forEach(c => {
    const b = el("button", "tab" + (c.id === current ? " active" : ""), c.label);
    b.type = "button"; b.onclick = () => { current = c.id; drawTabs(); drawGrid(); };
    tabs.append(b);
  });
}
function drawGrid() {
  grid.textContent = "";
  PRODUCTS.filter(p => current === "all" || p.cat === current).forEach(p => {
    const card = el("div", "card");
    const art = el("div", "art"), frame = el("div", "frame " + p.shape); frame.style.setProperty("--c", p.color);
    art.append(frame);
    const add = el("button", "btn", "Add to cart"); add.type = "button"; add.onclick = () => { cart[p.id] = (cart[p.id] || 0) + 1; save(); drawCart(); cartEl.classList.add("open"); };
    const bargain = el("a", "btn light", "Bargain"); bargain.href = "chat.html?product=" + encodeURIComponent(p.id);
    bargain.style.marginTop = "8px";
    card.append(art, el("h3", "", p.name), el("div", "price", money(p.price)), add, bargain);
    grid.append(card);
  });
}
function drawCart() {
  itemsEl.textContent = ""; let total = 0, count = 0;
  Object.entries(cart).forEach(([id, q]) => {
    const p = find(id); if (!p || q < 1) return;
    total += p.price * q; count += q;
    const li = el("li"); li.append(el("span", "", p.name + " × " + q + " — " + money(p.price * q)));
    const rm = el("button", "", "−"); rm.type = "button"; rm.setAttribute("aria-label", "Remove one " + p.name);
    rm.onclick = () => { cart[id] -= 1; if (cart[id] < 1) delete cart[id]; save(); drawCart(); };
    li.append(rm); itemsEl.append(li);
  });
  if (!count) itemsEl.append(el("li", "", "Your cart is empty."));
  totalEl.textContent = "Total: " + money(total); countEl.textContent = count;
}

document.getElementById("cartBtn").onclick = () => cartEl.classList.toggle("open");
document.getElementById("closeCart").onclick = () => cartEl.classList.remove("open");
document.getElementById("checkout").onclick = async () => {
  noteEl.textContent = "";
  const lines = Object.entries(cart).filter(([id, q]) => find(id) && q > 0);
  if (!lines.length) { noteEl.textContent = "Add a frame to your cart first."; return; }
  try {
    const { auth, db } = await import("./firebase-config.js");
    if (!auth.currentUser) { location.href = "signin.html"; return; }
    const { addDoc, collection, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    const items = lines.map(([id, q]) => ({ id, name: find(id).name, qty: q, price: find(id).price }));
    await addDoc(collection(db, "orders"), {
      uid: auth.currentUser.uid, email: auth.currentUser.email || "", items,
      total: items.reduce((s, i) => s + i.price * i.qty, 0), createdAt: serverTimestamp()
    });
    cart = {}; save(); drawCart();
    noteEl.textContent = "Order received. We will contact you to confirm delivery.";
  } catch (e) { noteEl.textContent = "Could not place the order. Please try again."; console.warn(e); }
};

drawTabs(); drawGrid(); drawCart();
