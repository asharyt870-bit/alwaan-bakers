const allProducts = window.ALWAAN_PRODUCTS || [];

const hiddenProductIds = [37, 38, 39];

const products = allProducts.filter(
  p => !hiddenProductIds.includes(Number(p.id))
);

const categoryName = category =>
  category === "Pastries" ? "Patties" : category;

const money = n => "Rs " + Number(n).toLocaleString("en-PK");

let cart = JSON.parse(localStorage.getItem("alwaanCart") || "[]");
let activeCategory = "All";

const grid = document.getElementById("productGrid");
const filters = document.getElementById("filters");
const search = document.getElementById("searchInput");

function save() {
  localStorage.setItem("alwaanCart", JSON.stringify(cart));
  renderCart();
}

function renderFilters() {
  const categories = [
    "All",
    ...new Set(products.map(p => categoryName(p.category)))
  ];

  filters.innerHTML = categories.map(c => `
    <button class="filter ${c === activeCategory ? "active" : ""}"
      data-cat="${c}">
      ${c}
    </button>
  `).join("");

  filters.querySelectorAll("button").forEach(button => {
    button.onclick = () => {
      activeCategory = button.dataset.cat;
      renderFilters();
      renderProducts();
    };
  });
}

function renderProducts() {
  const q = search.value.trim().toLowerCase();

  const list = products.filter(p =>
    (activeCategory === "All" ||
      categoryName(p.category) === activeCategory) &&
    p.name.toLowerCase().includes(q)
  );

  grid.innerHTML = list.length
    ? list.map(p => `
      <article class="product-card">
        <div class="product-image">
          <img loading="lazy" src="${p.image}" alt="${p.name}">
        </div>

        <div class="product-info">
          <span class="product-cat">
            ${categoryName(p.category)}
          </span>

          <button class="add-btn"
            data-add="${p.id}"
            aria-label="Add ${p.name} to cart">+</button>

          <h3>${p.name}</h3>

          <span class="product-price">
            ${p.price === null ? "Price on request" : money(p.price)}
            <small>${p.unit}</small>
          </span>
        </div>
      </article>
    `).join("")
    : `<p class="empty">No treats found. Try another search.</p>`;

  grid.querySelectorAll("[data-add]").forEach(button => {
    button.onclick = () => {
      const id = Number(button.dataset.add);
      const item = cart.find(x => x.id === id);

      if (item) {
        item.qty++;
      } else {
        cart.push({ id, qty: 1 });
      }

      save();
      openCart();
    };
  });
}

function renderCart() {
  cart = cart.filter(x => products.some(p => p.id === x.id));

  const count = cart.reduce((s, x) => s + x.qty, 0);

  document.getElementById("cartCount").textContent = count;

  const items = document.getElementById("cartItems");

  items.innerHTML = cart.length
    ? cart.map(x => {
      const p = products.find(y => y.id === x.id);

      return `
        <div class="cart-row">
          <img src="${p.image}" alt="${p.name}">

          <div>
            <b>${p.name}</b>

            <small>
              ${p.price === null ? "Price on request" : money(p.price)}
              · ${p.unit}
            </small>

            <div class="qty">
              <button data-dec="${p.id}">−</button>
              <span>${x.qty}</span>
              <button data-inc="${p.id}">+</button>
            </div>
          </div>

          <strong>
            ${p.price === null
              ? "Price on request"
              : money(p.price * x.qty)}
          </strong>
        </div>
      `;
    }).join("")
    : `<p class="empty">Your basket is waiting for something sweet.</p>`;

  items.querySelectorAll("[data-inc]").forEach(button => {
    button.onclick = () => {
      cart.find(x => x.id === Number(button.dataset.inc)).qty++;
      save();
    };
  });

  items.querySelectorAll("[data-dec]").forEach(button => {
    button.onclick = () => {
      const id = Number(button.dataset.dec);
      const item = cart.find(x => x.id === id);

      item.qty--;

      if (item.qty <= 0) {
        cart = cart.filter(x => x.id !== id);
      }

      save();
    };
  });

  const total = cart.reduce((s, x) => {
    const p = products.find(y => y.id === x.id);
    return s + (p.price || 0) * x.qty;
  }, 0);

  document.getElementById("cartTotal").textContent = money(total);

  localStorage.setItem("alwaanCart", JSON.stringify(cart));
}

const drawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

function openCart() {
  drawer.classList.add("open");
  overlay.classList.add("show");
}

function closeCart() {
  drawer.classList.remove("open");
  overlay.classList.remove("show");
}

document.getElementById("openCart").onclick = openCart;
document.getElementById("closeCart").onclick = closeCart;
overlay.onclick = closeCart;

document.getElementById("checkoutBtn").onclick = () => {
  if (!cart.length) {
    alert("Please add a product first.");
    return;
  }

  document.getElementById("checkoutModal").classList.add("show");
};

document.getElementById("closeCheckout").onclick = () => {
  document.getElementById("checkoutModal").classList.remove("show");
};

document.getElementById("checkoutForm").onsubmit = e => {
  e.preventDefault();

  if (!cart.length) return;

  const d = new FormData(e.target);

  const name = d.get("name");
  const phone = d.get("phone");
  const method = d.get("method");
  const address = d.get("address");

  const lines = cart.map(x => {
    const p = products.find(y => y.id === x.id);

    return `• ${p.name} x ${x.qty} — ${
      p.price === null
        ? "Price on request"
        : money(p.price * x.qty)
    } (${p.unit})`;
  });

  const total = cart.reduce((s, x) => {
    const p = products.find(y => y.id === x.id);
    return s + (p.price || 0) * x.qty;
  }, 0);

  const msg = `Assalam-o-Alaikum Alwaan Sweets! I would like to place an order:

${lines.join("\n")}

Subtotal: ${money(total)}

Name: ${name}
Phone: ${phone}
Order method: ${method}
Address / notes: ${address || "Not provided"}

Please confirm availability, delivery charges and payment details.`;

  window.open(
    "https://wa.me/923101289700?text=" + encodeURIComponent(msg),
    "_blank"
  );
};

document.getElementById("menuToggle").onclick = () => {
  document.getElementById("nav").classList.toggle("show");
};

document.querySelectorAll("#nav a").forEach(a => {
  a.onclick = () => {
    document.getElementById("nav").classList.remove("show");
  };
});

search.addEventListener("input", renderProducts);

document.getElementById("year").textContent =
  new Date().getFullYear();

renderFilters();
renderProducts();
renderCart();
