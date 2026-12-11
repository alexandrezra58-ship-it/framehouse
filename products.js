// ---------- Products (edit these) ----------
// To show a real photo, upload it to GitHub next to these files and add  img:"photo-name.jpg"  to the product.
// Without img, a drawn frame is shown instead.
const products = [
  {id:1,name:"Classic Wood Frame",cat:"Frames",price:80,color:"#7a5230",shape:""},
  {id:2,name:"Black Modern Frame",cat:"Frames",price:95,color:"#222",shape:""},
  {id:3,name:"Gold Wide Frame",cat:"Frames",price:120,color:"#c9a227",shape:"wide"},
  {id:4,name:"Round Mirror Frame",cat:"Frames",price:150,color:"#8a8f98",shape:"round"},
  {id:5,name:"Wall Art Print",cat:"Wall Art",price:60,color:"#1f5f5b",shape:"wide"},
  {id:6,name:"Canvas Painting",cat:"Wall Art",price:200,color:"#b5651d",shape:""},
  {id:7,name:"Photo Album",cat:"Gifts",price:70,color:"#6b3f6b",shape:"wide"},
  {id:8,name:"Desk Photo Stand",cat:"Gifts",price:45,color:"#3b6ea5",shape:""},
  {id:9,name:"Table Photo Frame Set",cat:"Frames",price:180,img:"table-frames.jpg"},
  {id:10,name:"Rustic Blue Wood Frame Art",cat:"Wall Art",price:250,img:"blue-wood-art.jpg"},
  {id:11,name:"Custom Photo Canvas",cat:"Wall Art",price:150,img:"photo-canvas.jpg"},
  {id:12,name:"Gold Ornate Frame 4x6",cat:"Frames",price:90,img:"gold-frame-4x6.jpg"}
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
      <div class="art">${p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy">` : `<div class="frame ${p.shape}" style="--c:${p.color}"></div>`}</div>
      <h3>${p.name}</h3>
      <div class="price">GH₵ ${p.price}</div>
      <a class="btn" href="chat.html?item=${encodeURIComponent(p.name)}">Ask about this</a>
    </div>`).join("");
}
if($("tabs")){ drawTabs(); drawProducts(); }

