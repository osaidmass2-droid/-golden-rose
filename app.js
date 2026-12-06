// GOLDEN ROSE - storefront demo. Edit products and store settings below.
const STORE_WHATSAPP = "050-6887100"; // Example: "972501234567" (country code + number, digits only)
const CURRENCY = "₪";

const starterProducts = [
  {id:1,name:"مجموعة مكياج يومية",category:"مكياج",price:129,icon:"💄",description:""},
  {id:2,name:"أحمر شفاه",category:"مكياج",price:45,icon:"💋"},
  {id:3,name:"ماسكارا",category:"مكياج",price:55,icon:"✨"},
  {id:4,name:"ساعة كلاسيكية نسائية",category:"ساعات",price:220,icon:"⌚"},
  {id:5,name:"ساعة أنيقة رجالية",category:"ساعات",price:280,icon:"⌚"},
  {id:6,name:"عطر نسائي",category:"عطور",price:180,icon:"🌸"},
  {id:7,name:"عطر رجالي",category:"عطور",price:195,icon:"🧴"},
  {id:8,name:"حقيبة يد نسائية",category:"حقائب",price:240,icon:"👜"}
];

const read = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};
let products = read("gr-products", starterProducts);
let cart = read("gr-cart", []);
let activeCategory = "الكل";

const $ = (selector) => document.querySelector(selector);
const money = (amount) => `${CURRENCY}${Number(amount).toFixed(2)}`;
const save = () => {
  localStorage.setItem("gr-products", JSON.stringify(products));
  localStorage.setItem("gr-cart", JSON.stringify(cart));
};

function renderProducts() {
  const query = $("#search-input").value.trim().toLowerCase();
  const shown = products.filter(p =>
    (activeCategory === "الكل" || p.category === activeCategory) &&
    p.name.toLowerCase().includes(query)
  );
  $("#product-grid").innerHTML = shown.map(p => `
    <article class="product-card">
      <div class="product-image">
        ${p.image ? `<img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy" onerror="this.remove()">` : `<span class="product-placeholder">${p.icon || "✿"}</span>`}
      </div>
      <div class="product-info">
        <p class="product-category">${escapeHTML(p.category)}</p>
        <h3>${escapeHTML(p.name)}</h3>
        <div class="product-bottom"><span class="price">${money(p.price)}</span>
          <button class="add-button" data-add="${p.id}">أضيفي للسلة +</button>
        </div>
      </div>
    </article>`).join("");
  $("#empty-state").classList.toggle("hidden", shown.length > 0);
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  $("#cart-count").textContent = count;
  $("#cart-items").innerHTML = cart.length ? cart.map(item => {
    const p = products.find(product => product.id === item.id);
    if (!p) return "";
    return `<div class="cart-item">
      <div><h4>${escapeHTML(p.name)}</h4><small>${money(p.price)} × ${item.quantity}</small></div>
      <div class="quantity-controls">
        <button data-change="${p.id}" data-delta="-1" aria-label="تقليل">−</button>
        <span>${item.quantity}</span>
        <button data-change="${p.id}" data-delta="1" aria-label="زيادة">+</button>
      </div>
    </div>`;
  }).join("") : `<p class="empty-state">سلتك فارغة حالياً 🌹</p>`;
  const total = cart.reduce((sum, item) => {
    const p = products.find(product => product.id === item.id);
    return sum + (p ? p.price * item.quantity : 0);
  }, 0);
  $("#cart-total").textContent = money(total);
}

function addToCart(id) {
  const found = cart.find(item => item.id === id);
  if (found) found.quantity++;
  else cart.push({id, quantity:1});
  save(); renderCart();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[char]));
}

function openCart() {
  $("#cart-drawer").classList.add("open");
  $("#drawer-backdrop").classList.add("open");
  $("#cart-drawer").setAttribute("aria-hidden","false");
}
function closeCart() {
  $("#cart-drawer").classList.remove("open");
  $("#drawer-backdrop").classList.remove("open");
  $("#cart-drawer").setAttribute("aria-hidden","true");
}

$("#categories").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".category").forEach(b => b.classList.toggle("active", b === button));
  renderProducts();
});
$("#search-input").addEventListener("input", renderProducts);
$("#product-grid").addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});
$("#cart-items").addEventListener("click", event => {
  const button = event.target.closest("[data-change]");
  if (!button) return;
  const id = Number(button.dataset.change);
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.quantity += Number(button.dataset.delta);
  if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
  save(); renderCart();
});
$("#cart-open").addEventListener("click", openCart);
$("#cart-close").addEventListener("click", closeCart);
$("#drawer-backdrop").addEventListener("click", closeCart);
$("#menu-toggle").addEventListener("click", () => $(".main-nav").classList.toggle("open"));
$("#search-toggle").addEventListener("click", () => {
  $("#search-input").focus();
  $("#shop").scrollIntoView({behavior:"smooth"});
});
$("#checkout-button").addEventListener("click", () => {
  if (!cart.length) return alert("السلة فارغة.");
  if (!STORE_WHATSAPP) return alert("يرجى إضافة رقم واتساب المتجر في بداية ملف app.js أولاً.");
  const lines = cart.map(item => {
    const p = products.find(product => product.id === item.id);
    return p ? `• ${p.name} × ${item.quantity} — ${money(p.price * item.quantity)}` : "";
  }).filter(Boolean);
  const total = cart.reduce((sum,item) => sum + (products.find(p=>p.id===item.id)?.price || 0) * item.quantity, 0);
  const message = `مرحباً GOLDEN ROSE، أريد الاستفسار عن طلبي:\n${lines.join("\n")}\nالمجموع: ${money(total)}`;
  window.open(`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

$("#admin-open").addEventListener("click", () => $("#admin-dialog").showModal());
$("#admin-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = String(form.get("name")).trim();
  const price = Number(form.get("price"));
  const image = String(form.get("image") || "").trim();
  if (!name || !Number.isFinite(price) || price < 0) return;
  products.unshift({
    id: Date.now(), name, category: String(form.get("category")),
    price, image, icon:"✿"
  });
  save(); renderProducts(); event.currentTarget.reset(); $("#admin-dialog").close();
});
$("#year").textContent = new Date().getFullYear();
renderProducts(); renderCart();
