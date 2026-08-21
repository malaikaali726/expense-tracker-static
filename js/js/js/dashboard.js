// ===================================================
// Protect this page — redirect if not logged in
// ===================================================
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

if (!token) {
  window.location.href = "login.html";
}

document.getElementById("userGreeting").textContent = `Hi, ${user?.name || user?.email || ""}`;

// ===================================================
// Logout
// ===================================================
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "login.html";
});

// ===================================================
// Fetch helpers (with auth header)
// ===================================================
function authFetch(url, options = {}) {
  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });
}

// ===================================================
// Load expenses + totals
// ===================================================
function loadData() {
  authFetch(`${API_URL}/api/expenses`)
    .then((res) => res.json())
    .then(renderExpenses);

  authFetch(`${API_URL}/api/expenses/totals`)
    .then((res) => res.json())
    .then(renderTotals);
}

function renderTotals(totals) {
  const grandTotal = totals.reduce((sum, t) => sum + t.total, 0);
  document.getElementById("grandTotal").textContent = `Rs ${grandTotal.toLocaleString()}`;

  const container = document.getElementById("categoryTotals");
  container.innerHTML = "";
  totals.forEach((t) => {
    const pill = document.createElement("div");
    pill.className = "category-pill";
    pill.innerHTML = `<span>${t._id}</span><strong>Rs ${t.total.toLocaleString()}</strong>`;
    container.appendChild(pill);
  });
}

function renderExpenses(expenses) {
  const list = document.getElementById("expenseList");
  list.innerHTML = "";

  if (expenses.length === 0) {
    list.innerHTML = `<li class="empty-state">No expenses yet. Add your first one above.</li>`;
    return;
  }

  expenses.forEach((exp) => {
    const li = document.createElement("li");
    li.className = "expense-row";
    li.innerHTML = `
      <div>
        <span class="expense-category">${exp.category}</span>
        ${exp.note ? `<span class="expense-note"> — ${exp.note}</span>` : ""}
        <span class="expense-date">${new Date(exp.date).toLocaleDateString()}</span>
      </div>
      <div class="expense-right">
        <span class="expense-amount">Rs ${exp.amount.toLocaleString()}</span>
        <button class="delete-btn" data-id="${exp._id}">Delete</button>
      </div>
    `;
    list.appendChild(li);
  });

  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      authFetch(`${API_URL}/api/expenses/${btn.dataset.id}`, { method: "DELETE" }).then(loadData);
    });
  });
}

// ===================================================
// Add new expense
// ===================================================
document.getElementById("expenseForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("category").value;
  const note = document.getElementById("note").value.trim();
  const errorEl = document.getElementById("formError");
  const addBtn = document.getElementById("addBtn");
  errorEl.textContent = "";

  if (!amount || Number(amount) <= 0) {
    errorEl.textContent = "Please enter a valid amount.";
    return;
  }

  addBtn.textContent = "Adding...";
  addBtn.disabled = true;

  authFetch(`${API_URL}/api/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: Number(amount), category, note }),
  })
    .then((res) => {
      if (!res.ok) throw new Error();
      document.getElementById("amount").value = "";
      document.getElementById("note").value = "";
      loadData();
    })
    .catch(() => {
      errorEl.textContent = "Something went wrong. Please try again.";
    })
    .finally(() => {
      addBtn.textContent = "Add Expense";
      addBtn.disabled = false;
    });
});

loadData();