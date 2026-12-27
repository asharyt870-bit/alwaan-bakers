const supabase = window.supabaseClient;
alert("ADMIN JS LOADED");


const OWNER_UID = "2c36350f-17b7-4175-8044-f03b78ac8911";

const loginView = document.getElementById("loginView");
const dashboardView = document.getElementById("dashboardView");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const ordersBody = document.getElementById("ordersBody");
const dashboardMessage = document.getElementById("dashboardMessage");

let allOrders = [];

const statuses = [
  "pending",
  "confirmed",
  "preparing",
  "completed",
  "cancelled"
];

function showLogin() {
  loginView.hidden = false;
  dashboardView.hidden = true;
}

function showDashboard() {
  loginView.hidden = true;
  dashboardView.hidden = false;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function formatMoney(value) {
  return "Rs " + Number(value || 0).toLocaleString("en-PK");
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}


// LOGIN

loginForm.addEventListener("submit", async e => {
  e.preventDefault();

  loginError.textContent = "";

  if (!supabase) {
    alert("Supabase connection missing! Check supabase.js");
    loginError.textContent = "Supabase connection is missing.";
    return;
  }

  const button = document.getElementById("loginButton");
  button.disabled = true;
  button.textContent = "Signing in...";

  try {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      throw new Error("Email aur password dono enter karo.");
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    console.log("LOGIN RESPONSE:", data, error);

    if (!data.user) {
      throw new Error("User information nahi mili.");
    }

    if (data.user.id !== OWNER_UID) {
      await supabase.auth.signOut();
      throw new Error("Access denied! Sirf website owner login kar sakta hai.");
    }

    showDashboard();
    await loadOrders();

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    loginError.textContent = error.message || "Login failed.";

    alert("LOGIN ERROR:\n\n" + (error.message || "Unknown error"));

    showLogin();

  } finally {
    button.disabled = false;
    button.textContent = "Sign In";
  }
});


// LOAD ORDERS

async function loadOrders() {
  dashboardMessage.textContent = "Loading orders...";

  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    allOrders = data || [];

    updateStats();
    renderOrders();

    dashboardMessage.textContent =
      allOrders.length + " order(s) loaded.";

  } catch (error) {
    console.error("ORDERS ERROR:", error);

    dashboardMessage.textContent =
      "Could not load orders: " + error.message;

    ordersBody.innerHTML = "";

    alert("ORDERS ERROR:\n\n" + error.message);
  }
}


// DASHBOARD COUNTS

function updateStats() {
  document.getElementById("totalOrders").textContent =
    allOrders.length;

  document.getElementById("pendingOrders").textContent =
    allOrders.filter(o => o.status === "pending").length;

  document.getElementById("preparingOrders").textContent =
    allOrders.filter(o => o.status === "preparing").length;

  document.getElementById("completedOrders").textContent =
    allOrders.filter(o => o.status === "completed").length;
}


// DISPLAY ORDERS

function renderOrders() {
  const search = document
    .getElementById("orderSearch")
    .value.trim().toLowerCase();

  const filtered = allOrders.filter(order => {
    const name = String(order.customer_name || "").toLowerCase();
    const phone = String(order.phone || "").toLowerCase();

    return name.includes(search) || phone.includes(search);
  });

  document.getElementById("emptyOrders").hidden =
    filtered.length !== 0;

  ordersBody.innerHTML = filtered.map(order => {
    const items = Array.isArray(order.items)
      ? order.items
      : [];

    const itemHTML = items.map(item => `
      <span class="item-line">
        ${escapeHTML(item.name)} × ${escapeHTML(item.qty)}
      </span>
    `).join("");

    const options = statuses.map(status => `
      <option value="${status}"
        ${order.status === status ? "selected" : ""}>
        ${status}
      </option>
    `).join("");

    return `
      <tr>
        <td>
          <span class="customer-name">
            ${escapeHTML(order.customer_name)}
          </span>
          <span class="customer-phone">
            ${escapeHTML(order.phone)}
          </span>
        </td>

        <td>
          ${itemHTML || "No item details"}
          <small>${escapeHTML(order.method || "")}</small>
          <small>${escapeHTML(order.address || "")}</small>
        </td>

        <td>
          <strong>${formatMoney(order.total)}</strong>
        </td>

        <td>
          <span class="order-date">
            ${formatDate(order.created_at)}
          </span>
        </td>

        <td>
          ${escapeHTML(order.status)}
        </td>

        <td>
          <select class="status-select"
            data-status="${escapeHTML(order.id)}">
            ${options}
          </select>

          <button class="save-status"
            data-save="${escapeHTML(order.id)}">
            Save
          </button>
        </td>
      </tr>
    `;
  }).join("");

  ordersBody.querySelectorAll("[data-save]").forEach(button => {
    button.onclick = () => updateOrderStatus(button.dataset.save);
  });
}


// UPDATE ORDER STATUS

async function updateOrderStatus(id) {
  const select = ordersBody.querySelector(
    `[data-status="${CSS.escape(String(id))}"]`
  );

  if (!select) return;

  const newStatus = select.value;

  if (!statuses.includes(newStatus)) {
    alert("Invalid order status.");
    return;
  }

  try {
    const { data, error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", id)
      .select("id");

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error("Order update nahi hua. Owner permission check karo.");
    }

    alert("Order status updated!");
    await loadOrders();

  } catch (error) {
    alert("Status update failed: " + error.message);
  }
}


// SEARCH AND REFRESH

document.getElementById("orderSearch").addEventListener(
  "input",
  renderOrders
);

document.getElementById("refreshButton").onclick = loadOrders;


// LOGOUT

document.getElementById("logoutButton").onclick = async () => {
  await supabase.auth.signOut();

  allOrders = [];
  showLogin();
};


// CHECK EXISTING LOGIN

async function startDashboard() {
  if (!supabase) {
    loginError.textContent = "Supabase connection is missing.";
    alert("Supabase connection missing! Check supabase.js");
    return;
  }

  try {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    if (data.session) {
      if (data.session.user.id !== OWNER_UID) {
        await supabase.auth.signOut();
        showLogin();
        return;
      }

      showDashboard();
      await loadOrders();

    } else {
      showLogin();
    }

  } catch (error) {
    console.error("SESSION ERROR:", error);
    loginError.textContent = error.message;
    alert("SESSION ERROR:\n\n" + error.message);
    showLogin();
  }
}

startDashboard();
