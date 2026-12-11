import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ---------- Products (edit these) ----------
const products = [
  {id:1,name:"Classic Wood Frame",cat:"Frames",price:80,color:"#7a5230",shape:""},
  {id:2,name:"Black Modern Frame",cat:"Frames",price:95,color:"#222",shape:""},
  {id:3,name:"Gold Wide Frame",cat:"Frames",price:120,color:"#c9a227",shape:"wide"},
  {id:4,name:"Round Mirror Frame",cat:"Frames",price:150,color:"#8a8f98",shape:"round"},
  {id:5,name:"Wall Art Print",cat:"Wall Art",price:60,color:"#1f5f5b",shape:"wide"},
  {id:6,name:"Canvas Painting",cat:"Wall Art",price:200,color:"#b5651d",shape:""},
  {id:7,name:"Photo Album",cat:"Gifts",price:70,color:"#6b3f6b",shape:"wide"},
  {id:8,name:"Desk Photo Stand",cat:"Gifts",price:45,color:"#3b6ea5",shape:""}
];
let cart = JSON.parse(localStorage.getItem("cart") || "[]");
let category = "All";
// Paste your Paystack PUBLIC key here (starts with pk_test_ or pk_live_). Never use the secret key (sk_).
const PAYSTACK_PUBLIC_KEY = "PASTE_YOUR_PAYSTACK_PUBLIC_KEY";
const $ = id => document.getElementById(id);

function drawTabs(){
  const cats = ["All", ...new Set(products.map(p => p.cat))];
  $("tabs").innerHTML = cats.map(c =>
    `<button class="tab ${c===category?'active':''}" data-c="${c}">${c}</button>`).join("");
  document.querySelectorAll(".tab").forEach(b => b.onclick = () => {category=b.dataset.c; drawTabs(); drawProducts();});
}
function drawProducts(){
  $("products").innerHTML = products.filter(p => category==="All" || p.cat===category).map(p => `
    <div class="card">
      <div class="art"><div class="frame ${p.shape}" style="--c:${p.color}"></div></div>
      <h3>${p.name}</h3>
      <div class="price">GH₵ ${p.price}</div>
      <button class="btn" onclick="addToCart(${p.id})">Add to cart</button>
    </div>`).join("");
}
function save(){ localStorage.setItem("cart", JSON.stringify(cart)); drawCart(); }
function addToCart(id){
  const item = cart.find(i => i.id===id);
  item ? item.qty++ : cart.push({id, qty:1});
  save(); $("cart").classList.add("open");
}
function removeOne(id){
  const item = cart.find(i => i.id===id);
  if(item && --item.qty <= 0) cart = cart.filter(i => i.id!==id);
  save();
}
window.addToCart = addToCart; window.removeOne = removeOne;
function drawCart(){
  let total = 0, count = 0;
  $("cartList").innerHTML = cart.length ? cart.map(i => {
    const p = products.find(x => x.id===i.id);
    total += p.price*i.qty; count += i.qty;
    return `<li><span>${p.name} × ${i.qty}</span><span>GH₵ ${p.price*i.qty} <button onclick="removeOne(${p.id})" aria-label="Remove one">−</button></span></li>`;
  }).join("") : "<li>Your cart is empty. Add something you like.</li>";
  $("total").textContent = total; $("count").textContent = count;
}
$("cartBtn").onclick = () => $("cart").classList.add("open");
$("closeCart").onclick = () => $("cart").classList.remove("open");
$("checkout").onclick = async () => {
  if(!cart.length) return alert("Your cart is empty.");
  const u = auth.currentUser;
  if(!u){ alert("Please sign in to continue."); location.href="signin.html"; return; }
  const items = cart.map(i => { const p = products.find(x => x.id===i.id); return {id:p.id, name:p.name, price:p.price, qty:i.qty}; });
  const total = items.reduce((s,i) => s + i.price*i.qty, 0);
  if(PAYSTACK_PUBLIC_KEY.startsWith("PASTE")) return alert("Payment is not set up yet. Add your Paystack public key in script.js.");
  const popup = new PaystackPop();
  popup.newTransaction({
    key: PAYSTACK_PUBLIC_KEY,
    email: u.email,
    amount: Math.round(total * 100),   // Paystack uses pesewas (GHS 1 = 100)
    currency: "GHS",
    onSuccess: async (t) => {
      try{
        // saves the paid order in the database
        await addDoc(collection(db,"orders"), {uid:u.uid, email:u.email, items, total, status:"paid", reference:t.reference, createdAt:serverTimestamp()});
        alert("Payment received. Thank you! Your order is confirmed.");
        cart = []; save(); $("cart").classList.remove("open");
      }catch(e){ alert("Your payment went through, but we could not save the order. Please contact us with this reference: " + t.reference); }
    },
    onCancel: () => alert("Payment cancelled. Your cart is still saved.")
  });
};

// Show the signed-in user in the menu
onAuthStateChanged(auth, u => {
  if(u){
    const name = (u.displayName || u.email.split("@")[0]).split(" ")[0];
    $("authArea").innerHTML = `<span class="user-pill">${u.photoURL?`<img src="${u.photoURL}" alt="">`:""}<span>${name}</span> <a href="#" id="out">Sign out</a></span>`;
    $("out").onclick = e => { e.preventDefault(); signOut(auth); };
  } else {
    $("authArea").innerHTML = '<a href="signin.html">Sign in</a>';
  }
});
if($("tabs")){ drawTabs(); drawProducts(); }
drawCart();
