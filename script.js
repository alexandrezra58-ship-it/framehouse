import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, addDoc, getDocs, query, where, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Your WhatsApp number with country code, no + or spaces (example: 233241234567)
const WHATSAPP = "233XXXXXXXXX";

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
let category = "All";
const $ = id => document.getElementById(id);

function drawTabs(){
  const cats = ["All", ...new Set(products.map(p => p.cat))];
  $("tabs").innerHTML = cats.map(c => `<button class="tab ${c===category?'active':''}" data-c="${c}">${c}</button>`).join("");
  document.querySelectorAll(".tab").forEach(b => b.onclick = () => {category=b.dataset.c; drawTabs(); drawProducts();});
}
function drawProducts(){
  $("products").innerHTML = products.filter(p => category==="All" || p.cat===category).map(p => `
    <div class="card">
      <div class="art"><div class="frame ${p.shape}" style="--c:${p.color}"></div></div>
      <h3>${p.name}</h3>
      <div class="price">GH₵ ${p.price}</div>
      <a class="btn" href="chat.html?item=${encodeURIComponent(p.name)}">Ask about this</a>
    </div>`).join("");
}
if($("tabs")){ drawTabs(); drawProducts(); }

// ---------- Chat page ----------
const form = $("chatForm");
function updateWA(){
  const t = $("msgText").value.trim();
  $("waBtn").href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(t || "Hello Frame House");
}
async function loadMessages(u){
  const snap = await getDocs(query(collection(db,"messages"), where("uid","==",u.uid)));
  const list = snap.docs.map(d => d.data()).sort((a,b) => (b.createdAt?.seconds||0) - (a.createdAt?.seconds||0));
  const box = $("myMsgs");
  box.innerHTML = "";
  if(!list.length){ box.textContent = "No messages yet."; return; }
  list.forEach(m => {
    const d = document.createElement("div"); d.className = "bubble";
    d.textContent = m.message;   // textContent keeps it safe
    box.appendChild(d);
  });
}
if(form){
  const item = new URLSearchParams(location.search).get("item");
  if(item) $("msgText").value = `Hello, I am interested in: ${item}. Please tell me the price, delivery and how to pay.`;
  if(WHATSAPP.includes("X")) $("waBtn").style.display = "none";
  updateWA();
  $("msgText").addEventListener("input", updateWA);
  form.onsubmit = async e => {
    e.preventDefault();
    const u = auth.currentUser;
    const text = $("msgText").value.trim();
    if(!u || !text) return;
    $("sendBtn").disabled = true;
    try{
      await addDoc(collection(db,"messages"), {
        uid:u.uid, name:u.displayName || u.email.split("@")[0], email:u.email,
        phone:$("phone").value.trim(), message:text, createdAt:serverTimestamp()
      });
      $("status").textContent = "Message sent. We will reply by phone or email.";
      $("msgText").value = ""; updateWA(); loadMessages(u);
    }catch(err){ $("status").textContent = "Could not send. Check your internet and try again."; }
    $("sendBtn").disabled = false;
  };
}

// ---------- Sign-in status ----------
onAuthStateChanged(auth, u => {
  if(u){
    const name = (u.displayName || u.email.split("@")[0]).split(" ")[0];
    $("authArea").innerHTML = `<span class="user-pill">${u.photoURL?`<img src="${u.photoURL}" alt="">`:""}<span>${name}</span> <a href="#" id="out">Sign out</a></span>`;
    $("out").onclick = e => { e.preventDefault(); signOut(auth); };
  } else {
    $("authArea").innerHTML = '<a href="signin.html">Sign in</a>';
  }
  if(form){
    $("chatLogin").style.display = u ? "none" : "block";
    form.style.display = u ? "block" : "none";
    $("history").style.display = u ? "block" : "none";
    if(u) loadMessages(u);
  }
});
