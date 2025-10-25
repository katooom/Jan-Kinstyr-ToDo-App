/* Single script for all pages. Keeps dashboard features, adds spinner and responsiveness. */
document.addEventListener("DOMContentLoaded", () => {
  const loader = document.getElementById("loader");
  function showLoader(ms = 800, cb) {
    if (!loader) { if (cb) cb(); return; }
    loader.classList.add("show");
    setTimeout(() => { loader.classList.remove("show"); if (cb) cb(); }, ms);
  }

  /* ---------- AUTH (register/login) ---------- */
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", e => {
      e.preventDefault();
      const u = (document.getElementById("regUser").value || "").trim();
      const p = (document.getElementById("regPass").value || "").trim();
      if (!u || !p) return alert("Please fill username and password.");
      localStorage.setItem("user", u);
      localStorage.setItem("pass", p);
      showLoader(900, () => { alert("Registered. Please login."); window.location.href = "index.html"; });
    });
  }

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", e => {
      e.preventDefault();
      const u = (document.getElementById("loginUser").value || "").trim();
      const p = (document.getElementById("loginPass").value || "").trim();
      const storedU = localStorage.getItem("user");
      const storedP = localStorage.getItem("pass");
      if (u === storedU && p === storedP) {
        showLoader(700, () => { localStorage.setItem("todoUser", u); window.location.href = "dashboard.html"; });
      } else {
        alert("Invalid username or password!");
      }
    });
  }

  /* ---------- DASHBOARD ---------- */
  const taskListEl = document.getElementById("taskList");
  if (!taskListEl) return; // not dashboard page -> stop here

  // require login
  const currentUser = localStorage.getItem("todoUser");
  if (!currentUser) { alert("Please login first."); window.location.href = "index.html"; return; }

  // elements
  const menuBtn = document.getElementById("menuBtn");
  const sideMenu = document.getElementById("sideMenu");
  const overlay = document.getElementById("overlay");
  const hamburgerPin = document.getElementById("hamburgerPin");
  const logoutBtn = document.getElementById("logoutBtn");
  const completedBtn = document.getElementById("completedBtn");
  const trashBtn = document.getElementById("trashBtn");
  const completedPopup = document.getElementById("completedPopup");
  const trashPopup = document.getElementById("trashPopup");
  const completedList = document.getElementById("completedList");
  const trashList = document.getElementById("trashList");
  const clearCompleted = document.getElementById("clearCompleted");
  const clearTrash = document.getElementById("clearTrash");
  const backCompleted = document.getElementById("backCompleted");
  const backTrash = document.getElementById("backTrash");
  const recoverTasks = document.getElementById("recoverTasks");
  const searchBtn = document.getElementById("searchBtn");
  const searchPopup = document.getElementById("searchPopup");
  const closeSearch = document.getElementById("closeSearch");
  const searchBar = document.getElementById("searchBar");

  const addBtn = document.getElementById("addBtn");
  const taskInput = document.getElementById("taskInput");
  const categorySelect = document.getElementById("categorySelect");
  const customCategory = document.getElementById("customCategory");
  const dueInput = document.getElementById("dueInput");
  const dateDisplay = document.getElementById("dateDisplay");
  const timeDisplay = document.getElementById("timeDisplay");

  // storage keys
  const key = k => `${currentUser}_${k}`;
  let tasks = JSON.parse(localStorage.getItem(key("tasks")) || "[]");
  let completed = JSON.parse(localStorage.getItem(key("completed")) || "[]");
  let trash = JSON.parse(localStorage.getItem(key("trash")) || "[]");

  function saveAll() {
    localStorage.setItem(key("tasks"), JSON.stringify(tasks));
    localStorage.setItem(key("completed"), JSON.stringify(completed));
    localStorage.setItem(key("trash"), JSON.stringify(trash));
  }

  // clock
  function updateClock() {
    const now = new Date();
    dateDisplay.textContent = now.toLocaleDateString();
    timeDisplay.textContent = now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'});
  }
  updateClock(); setInterval(updateClock, 1000);

  // sidebar toggles & pin
  let pinned = false;
  menuBtn.addEventListener("click", () => { sideMenu.classList.toggle("show"); overlay.classList.toggle("show"); });
  overlay.addEventListener("click", () => { if (!pinned) { sideMenu.classList.remove("show"); overlay.classList.remove("show"); } });
  hamburgerPin?.addEventListener("click", () => { pinned = !pinned; if (pinned) { sideMenu.classList.add("show"); overlay.classList.remove("show"); } else { sideMenu.classList.remove("show"); } });

  // logout
  logoutBtn.addEventListener("click", () => { showLoader(700, () => { localStorage.removeItem("todoUser"); window.location.href = "index.html"; }); });

  // custom category toggle
  function handleCategoryChange() {
    if (!categorySelect) return;
    if (categorySelect.value === "__custom") { customCategory.classList.remove("hidden"); customCategory.focus(); }
    else { customCategory.classList.add("hidden"); }
  }
  categorySelect.addEventListener("change", handleCategoryChange);
  handleCategoryChange();

  // add task
  function addTask() {
    const title = (taskInput.value || "").trim();
    if (!title) return alert("Please enter a task title.");
    let category = categorySelect.value;
    if (category === "__custom") {
      category = (customCategory.value || "").trim();
      if (!category) return alert("Please enter a custom category.");
    }
    const due = dueInput.value ? new Date(dueInput.value).toISOString() : null;
    const now = new Date();
    const item = { id: Date.now(), text: title, category, due, created: now.toISOString() };
    tasks.unshift(item);
    saveAll();
    taskInput.value = ""; customCategory.value = ""; dueInput.value = "";
    handleCategoryChange();
    renderTasks();
  }
  addBtn.addEventListener("click", addTask);
  taskInput.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); addTask(); } });

  // render tasks (cards)
  function renderTasks(list = tasks) {
    taskListEl.innerHTML = "";
    if (!list.length) { taskListEl.innerHTML = `<li class="task-card">No tasks yet.</li>`; return; }
    list.forEach((t, i) => {
      const li = document.createElement("li");
      li.className = "task-card" + (t.due && new Date(t.due) < new Date() ? " overdue" : "");
      const created = new Date(t.created).toLocaleString();
      const dueStr = t.due ? new Date(t.due).toLocaleString() : "No due";
      li.innerHTML = `
        <div class="task-top">
          <div>
            <div class="task-title">${escapeHtml(t.text)}</div>
            <div class="task-meta"><span class="tag">${escapeHtml(t.category)}</span> • Added ${created}${t.due ? ` • Due ${dueStr}` : ""}</div>
          </div>
          <div class="task-actions">
            <button class="btn small complete" data-i="${i}">✅</button>
            <button class="btn small delete" data-i="${i}">🗑️</button>
          </div>
        </div>
      `;
      taskListEl.appendChild(li);
    });

    // attach handlers
    document.querySelectorAll(".btn.complete").forEach(b => {
      b.onclick = () => {
        const i = Number(b.dataset.i);
        completed.unshift(tasks[i]);
        tasks.splice(i,1);
        saveAll();
        renderTasks();
      };
    });
    document.querySelectorAll(".btn.delete").forEach(b => {
      b.onclick = () => {
        const i = Number(b.dataset.i);
        trash.unshift(tasks[i]);
        tasks.splice(i,1);
        saveAll();
        renderTasks();
      };
    });
  }

  // completed & trash popups
  completedBtn.addEventListener("click", () => {
    completedList.innerHTML = completed.map(c => `<li>${escapeHtml(c.text)} <div class="task-meta">${new Date(c.created).toLocaleString()}</div></li>`).join("");
    completedPopup.classList.add("show"); overlay.classList.add("show");
  });
  backCompleted.addEventListener("click", () => { completedPopup.classList.remove("show"); overlay.classList.remove("show"); });

  trashBtn.addEventListener("click", () => {
    trashList.innerHTML = trash.map(t => `<li>${escapeHtml(t.text)} <div class="task-meta">${new Date(t.created).toLocaleString()}</div></li>`).join("");
    trashPopup.classList.add("show"); overlay.classList.add("show");
  });
  backTrash.addEventListener("click", () => { trashPopup.classList.remove("show"); overlay.classList.remove("show"); });

  clearCompleted.addEventListener("click", () => { if (confirm("Clear all completed?")) { completed=[]; saveAll(); completedList.innerHTML=""; }});
  clearTrash.addEventListener("click", () => { if (confirm("Clear all trash?")) { trash=[]; saveAll(); trashList.innerHTML=""; }});
  recoverTasks.addEventListener("click", () => { if (!trash.length) return alert("Trash empty"); tasks.unshift(...trash); trash=[]; saveAll(); renderTasks(); trashList.innerHTML=""; alert("Recovered"); });

  // search popup behaviour
  searchBtn.addEventListener("click", () => { searchPopup.classList.add("show"); overlay.classList.add("show"); (searchBar||{}).value = ""; renderTasks(); });
  closeSearch.addEventListener("click", () => { searchPopup.classList.remove("show"); overlay.classList.remove("show"); (searchBar||{}).value=""; renderTasks(); });
  searchBar?.addEventListener("input", () => {
    const q = (searchBar.value || "").trim().toLowerCase();
    if (!q) return renderTasks();
    const filtered = tasks.filter(t => ((t.text + " " + (t.category||"")).toLowerCase()).includes(q));
    renderTasks(filtered);
  });

  // util escape
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }

  // initial render
  renderTasks();
});
