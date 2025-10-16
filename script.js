// Elements
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
const menuBtn = document.getElementById("menu-btn");
const closeBtn = document.getElementById("close-sidebar");

menuBtn.addEventListener("click", () => {
  sidebar.classList.add("show");
  overlay.classList.add("show");
  document.body.classList.add("sidebar-open");
});

closeBtn.addEventListener("click", closeSidebar);
overlay.addEventListener("click", closeSidebar);

function closeSidebar() {
  sidebar.classList.remove("show");
  overlay.classList.remove("show");
  document.body.classList.remove("sidebar-open");
}

// --- Tracker Logic ---
const form = document.getElementById("transaction-form");
const descInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const categoryInput = document.getElementById("category");
const listEl = document.getElementById("transaction-list");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const netBalanceEl = document.getElementById("net-balance");
const resetBtn = document.getElementById("reset-btn");
const formTitle = document.getElementById("form-title");
const editIdInput = document.getElementById("edit-id");
const emptyNote = document.getElementById("empty-note");

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let filter = "all";

function saveData() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function createTransactionElement(tx) {
  const li = document.createElement("li");
  li.className = `transaction-item ${tx.amount < 0 ? "expense" : "income"}`;
  li.innerHTML = `
    <div>
      <strong>${tx.description}</strong><br>
      <span class="category-badge">${tx.category || "Other"}</span>
      <span class="date-tag">${tx.date}</span>
    </div>
    <div><strong style="color:${tx.amount < 0 ? "#dc2626" : "#16a34a"}">${currency.format(tx.amount)}</strong></div>
    <div class="actions">
      <button class="btn ghost" onclick="startEdit(${tx.id})">✏️</button>
      <button class="btn ghost" onclick="deleteTransaction(${tx.id})">🗑️</button>
    </div>
  `;
  return li;
}

function render() {
  listEl.innerHTML = "";
  const filtered = transactions.filter(t =>
    filter === "all" ? true : filter === "income" ? t.amount > 0 : t.amount < 0
  );
  if (filtered.length === 0) {
    emptyNote.style.display = "block";
  } else {
    emptyNote.style.display = "none";
    filtered.forEach(tx => listEl.appendChild(createTransactionElement(tx)));
  }
  updateSummary();
}

function updateSummary() {
  const income = transactions.filter(t => t.amount > 0).reduce((a, b) => a + b.amount, 0);
  const expense = transactions.filter(t => t.amount < 0).reduce((a, b) => a + Math.abs(b.amount), 0);
  const net = income - expense;
  totalIncomeEl.textContent = currency.format(income);
  totalExpenseEl.textContent = currency.format(expense);
  netBalanceEl.textContent = currency.format(net);
  netBalanceEl.style.color = net < 0 ? "#dc2626" : "#16a34a";
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const desc = descInput.value.trim();
  const amt = parseFloat(amountInput.value);
  const date = dateInput.value;
  const category = categoryInput.value;
  const type = document.querySelector('input[name="type"]:checked').value;

  if (!desc || !date || !category || isNaN(amt) || amt <= 0) {
    alert("Please fill all fields correctly.");
    return;
  }

  const finalAmount = type === "expense" ? -Math.abs(amt) : Math.abs(amt);
  const editId = editIdInput.value;

  if (editId) {
    const index = transactions.findIndex(t => t.id === Number(editId));
    transactions[index] = { id: Number(editId), description: desc, amount: finalAmount, date, category };
    formTitle.textContent = "Add Transaction";
    document.getElementById("submit-btn").textContent = "Add";
  } else {
    transactions.push({ id: Date.now(), description: desc, amount: finalAmount, date, category });
  }

  saveData();
  render();
  form.reset();
  editIdInput.value = "";
});

function startEdit(id) {
  const tx = transactions.find(t => t.id === id);
  if (!tx) return;
  descInput.value = tx.description;
  amountInput.value = Math.abs(tx.amount);
  dateInput.value = tx.date;
  categoryInput.value = tx.category;
  document.querySelector(`input[value="${tx.amount < 0 ? "expense" : "income"}"]`).checked = true;
  editIdInput.value = tx.id;
  formTitle.textContent = "Edit Transaction";
  document.getElementById("submit-btn").textContent = "Update";
}

function deleteTransaction(id) {
  if (!confirm("Delete this transaction?")) return;
  transactions = transactions.filter(t => t.id !== id);
  saveData();
  render();
}

resetBtn.addEventListener("click", () => {
  form.reset();
  formTitle.textContent = "Add Transaction";
  editIdInput.value = "";
});

document.querySelectorAll('input[name="filter"]').forEach(r => {
  r.addEventListener("change", e => {
    filter = e.target.value;
    render();
  });
});

render();
