const allProducts = window.ALWAAN_PRODUCTS || [];

const hiddenProductIds = [37, 38, 39];

const products = allProducts.filter(
  p => !hiddenProductIds.includes(Number(p.id))
);

const categoryName = category =>
  category === "Pastries" ? "Patties" : category;

const money = n =>
  "Rs " + Number(n).toLocaleString("en-PK");

let cart = JSON.parse(localStorage.getItem("alwaanCart") || "[]");
let activeCategory = "All";
let selectedProduct = null;
let orderSubmitting = false;

const grid = document.getElementById("productGrid");
const filters = document.getElementById("filters");
const search = document.getElementById("searchInput");

const drawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

const productModal = document.getElementById("productModal");

function save() {
  localStorage.setItem("alwaanCart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  const item = cart.find(x => Number(x.id) === Number(id));

  if (item) {
    item.qty++;
  } else {
    cart.push({ id: Number(id), qty: 1 });
  }

  save();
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

function openProduct(id) {
  const p = products.find(x => Number(x.id) === Number(id));

  if (!p) return;

  selectedProduct = p;

  document.getElementById("detailImage").src = p.image;
  document.getElementById("detailImage").alt = p.name;

  document.getElementById("detailCategory").textContent =
    categoryName(p.category);

  document.getElementById("detailName").textContent = p.name;

  document.getElementById("detailPrice").textContent =
    p.price === null
      ? "Price on request"
      : money(p.price) + " " + p.unit;

  document.getElementById("detailDescription").textContent =
    p.desc || `Discover our ${p.name} from Alwaan Sweets. Freshly prepared with care and perfect for enjoying with family and friends.`;

  const message = `Assalam-o-Alaikum Alwaan Sweets! I want to enquire about ${p.name}. Please share more details.`;

  document.getElementById("detailWhatsApp").href =
    "https://wa.me/923101289700?text=" + encodeURIComponent(message);

  productModal.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeProduct() {
  productModal.classList.remove("show");
  document.body.style.overflow = "";
  selectedProduct = null;
}

document.getElementById("closeProduct").onclick = closeProduct;

productModal.addEventListener("click", e => {
  if (e.target === productModal) closeProduct();
});

document.getElementById("detailAdd").onclick = () => {
  if (!selectedProduct) return;

  addToCart(selectedProduct.id);
  closeProduct();
  openCart();
};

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

        <div class="product-image" data-detail="${p.id}">
          <img loading="lazy" src="${p.image}" alt="${p.name}">
        </div>

        <div class="product-info">

          <span class="product-cat">
            ${categoryName(p.category)}
          </span>

          <button class="add-btn"
            data-add="${p.id}"
            aria-label="Add ${p.name} to cart">+</button>

          <h3 data-detail="${p.id}">${p.name}</h3>

          <span class="product-price">
            ${p.price === null ? "Price on request" : money(p.price)}
            <small>${p.unit}</small>
          </span>

        </div>
      </article>
    `).join("")
    : `<p class="empty">No treats found. Try another search.</p>`;

  grid.querySelectorAll("[data-detail]").forEach(element => {
    element.onclick = () => {
      openProduct(element.dataset.detail);
    };
  });

  grid.querySelectorAll("[data-add]").forEach(button => {
    button.onclick = () => {
      addToCart(button.dataset.add);
      openCart();
    };
  });
}

function renderCart() {
  cart = cart.filter(x =>
    products.some(p => Number(p.id) === Number(x.id))
  );

  const count = cart.reduce((s, x) => s + x.qty, 0);

  document.getElementById("cartCount").textContent = count;

  const items = document.getElementById("cartItems");

  items.innerHTML = cart.length
    ? cart.map(x => {
      const p = products.find(y =>
        Number(y.id) === Number(x.id)
      );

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
      cart.find(x => Number(x.id) === Number(button.dataset.inc)).qty++;
      save();
    };
  });

  items.querySelectorAll("[data-dec]").forEach(button => {
    button.onclick = () => {
      const id = Number(button.dataset.dec);
      const item = cart.find(x => Number(x.id) === id);

      item.qty--;

      if (item.qty <= 0) {
        cart = cart.filter(x => Number(x.id) !== id);
      }

      save();
    };
  });

  const total = cart.reduce((s, x) => {
    const p = products.find(y => Number(y.id) === Number(x.id));
    return s + (p.price || 0) * x.qty;
  }, 0);

  document.getElementById("cartTotal").textContent = money(total);

  localStorage.setItem("alwaanCart", JSON.stringify(cart));
}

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


// SUPABASE ORDER CHECKOUT

document.getElementById("checkoutForm").onsubmit = async e => {
  e.preventDefault();

  if (orderSubmitting) return;

  if (!cart.length) {
    alert("Please add a product first.");
    return;
  }

  const supabase = window.supabaseClient;

  if (!supabase) {
    alert("Database connection nahi hui. Please try again.");
    console.error("Supabase client not found.");
    return;
  }

  const form = e.target;
  const submitButton = form.querySelector('[type="submit"]');

  orderSubmitting = true;

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Please wait...";
  }

  try {
    const d = new FormData(form);

    const name = d.get("name");
    const phone = d.get("phone");
    const method = d.get("method");
    const address = d.get("address");

    const orderItems = cart.map(x => {
      const p = products.find(y => Number(y.id) === Number(x.id));

      return {
        id: p.id,
        name: p.name,
        qty: x.qty,
        price: p.price,
        unit: p.unit
      };
    });

    const total = cart.reduce((s, x) => {
      const p = products.find(y => Number(y.id) === Number(x.id));
      return s + (p.price || 0) * x.qty;
    }, 0);

    const lines = cart.map(x => {
      const p = products.find(y => Number(y.id) === Number(x.id));

      return `• ${p.name} x ${x.qty} — ${
        p.price === null
          ? "Price on request"
          : money(p.price * x.qty)
      } (${p.unit})`;
    });

    const msg = `Assalam-o-Alaikum Alwaan Sweets! I would like to place an order:

${lines.join("\n")}

Subtotal: ${money(total)}

Name: ${name}
Phone: ${phone}
Order method: ${method}
Address / notes: ${address || "Not provided"}

Please confirm availability, delivery charges and payment details.`;

    // Save order in Supabase. No SELECT permission is required.
    const { error } = await supabase
      .from("orders")
      .insert([{
        customer_name: name,
        phone: phone,
        method: method,
        address: address || "",
        items: orderItems,
        total: total,
        status: "Pending"
      }]);

    if (error) {
      throw error;
    }

    // Clear cart only after successful database save.
    cart = [];
    save();

    document.getElementById("checkoutModal").classList.remove("show");
    closeCart();

    alert("Order successfully saved! WhatsApp is opening now.");

    // Open WhatsApp in the same tab. No about:blank window.
    const whatsappURL =
      "https://wa.me/923101289700?text=" + encodeURIComponent(msg);

    window.location.href = whatsappURL;

  } catch (error) {
    console.error("Order saving failed:", error);

    alert(
      "Order save nahi hua!\n\nError: " +
      (error.message || JSON.stringify(error))
    );

  } finally {
    orderSubmitting = false;

    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Place Order";
    }
  }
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
