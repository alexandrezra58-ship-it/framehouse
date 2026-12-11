// Shared product list. Edit names, prices and categories here.
export const PRODUCTS = [
  { id: "p1", name: "Classic Gold Frame (A4)",   cat: "photo", price: 120, color: "#d4a017", shape: "" },
  { id: "p2", name: "c:\Users\Fred\Desktop\Framehous 1\logo.png",     cat: "wall",  price: 180, color: "#0b3d91", shape: "" },
  { id: "p3", name: "c:\Users\Fred\Desktop\Framehous 1\WhatsApp Image 2026-12-10 at 14.16.34.jpeg (A4)",   cat: "photo", price: 100, color: "#1b1b1b", shape: "" },
  { id: "p4", name: "c:\Users\Fred\Desktop\Framehous 1\WhatsApp Image 2026-12-10 at 14.16.50.jpeg(5x7)",  cat: "photo", price: 85,  color: "#7a5230", shape: "wide" },
  { id: "p5", name: "c:\Users\Fred\Desktop\Framehous 1\WhatsApp Image 2026-12-10 at 14.16.50.jpeg,          cat: "round", price: 150, color: "#b78707", shape: "round" },
  { id: "p6", name: "c:\Users\Fred\Desktop\Framehous 1\WhatsApp Image 2026-12-10 at 14.17.01.jpeg",  cat: "wall",  price: 220, color: "#e9edf5", shape: "" }
];
export const CATEGORIES = [
  { id: "all", label: "All frames" }, { id: "photo", label: "Photo frames" },
  { id: "wall", label: "Wall art frames" }, { id: "round", label: "Round frames" }
];
export const money = n => "GH₵ 89" + Number(n).toLocaleString("en-GH", { maximumFractionDigits: 2 });
