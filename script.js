// ================================
// Aplikasi Papan Tugas (sticky notes)
// ================================

// ----- Ambil elemen-elemen dari DOM -----
const addForm = document.getElementById("addForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const filtersNav = document.getElementById("filters");
const emptyState = document.getElementById("emptyState");
const itemsLeftLabel = document.getElementById("itemsLeft");
const clearCompletedBtn = document.getElementById("clearCompleted");
const ringFill = document.getElementById("ringFill");
const progressLabel = document.getElementById("progressLabel");
const todayDateLabel = document.getElementById("todayDate");

// ----- Variabel state aplikasi -----
const STORAGE_KEY = "todo-app-tasks-v2";
const NOTE_COLORS = ["", "note--pink", "note--blue", "note--green"]; // "" = kuning (default)
const RING_CIRCUMFERENCE = 169.6; // 2 * PI * r(27), harus sama dengan nilai di CSS

let tasks = [];              // array of { id, text, done, color, rotation }
let currentFilter = "all";   // "all" | "active" | "completed"

// ----- Fungsi bantu: simpan & muat data dari localStorage -----
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    tasks = JSON.parse(stored);
  } else {
    tasks = [];
  }
}

// ----- Fungsi bantu: tampilkan tanggal hari ini -----
function showTodayDate() {
  const now = new Date();
  const options = { weekday: "long", day: "numeric", month: "long" };
  todayDateLabel.textContent = now.toLocaleDateString("id-ID", options);
}

// ----- Fungsi bantu: angka acak untuk kemiringan catatan -----
function randomRotation() {
  const min = -6;
  const max = 6;
  return Math.round(Math.random() * (max - min) + min);
}

// ----- Menambah tugas baru -----
function addTask(text) {
  const trimmed = text.trim();
  if (trimmed === "") {
    return; // struktur kondisi: abaikan input kosong
  }

  const colorIndex = tasks.length % NOTE_COLORS.length;

  const newTask = {
    id: Date.now(),
    text: trimmed,
    done: false,
    color: NOTE_COLORS[colorIndex],
    rotation: randomRotation(),
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();
}

// ----- Menghapus tugas berdasarkan id -----
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

// ----- Menandai tugas selesai / belum selesai -----
function toggleTask(id) {
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      tasks[i].done = !tasks[i].done;
      break;
    }
  }
  saveTasks();
  renderTasks();
}

// ----- Menghapus semua tugas yang sudah selesai -----
function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  renderTasks();
}

// ----- Menyaring tugas sesuai filter aktif -----
function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.done);
  } else if (currentFilter === "completed") {
    return tasks.filter((task) => task.done);
  }
  return tasks; // "all"
}

// ----- Membuat satu elemen catatan (sticky note) -----
function createNoteElement(task) {
  const li = document.createElement("li");
  li.className = "note" + (task.color ? " " + task.color : "") + (task.done ? " is-done" : "");
  li.style.transform = "rotate(" + task.rotation + "deg)";

  const pin = document.createElement("span");
  pin.className = "note__pin";

  const span = document.createElement("p");
  span.className = "note__text";
  span.textContent = task.text;

  const row = document.createElement("div");
  row.className = "note__row";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "note__checkbox";
  checkbox.checked = task.done;
  checkbox.setAttribute("aria-label", "Tandai selesai");
  checkbox.addEventListener("change", () => toggleTask(task.id));

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "note__delete";
  deleteBtn.textContent = "lepas";
  deleteBtn.setAttribute("aria-label", "Hapus tugas");
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  row.appendChild(checkbox);
  row.appendChild(deleteBtn);

  li.appendChild(pin);
  li.appendChild(span);
  li.appendChild(row);

  return li;
}

// ----- Merender ulang seluruh tampilan papan tugas -----
function renderTasks() {
  taskList.innerHTML = "";

  const filtered = getFilteredTasks();

  if (filtered.length === 0) {
    emptyState.classList.add("is-visible");
  } else {
    emptyState.classList.remove("is-visible");
    for (const task of filtered) {
      const noteEl = createNoteElement(task);
      taskList.appendChild(noteEl);
    }
  }

  updateFooter();
  updateProgress();
}

// ----- Memperbarui teks jumlah tugas tersisa -----
function updateFooter() {
  const remaining = tasks.filter((task) => !task.done).length;
  itemsLeftLabel.textContent = remaining + " tugas tersisa";
}

// ----- Memperbarui cincin progres & labelnya -----
function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;

  if (total === 0) {
    ringFill.style.strokeDashoffset = RING_CIRCUMFERENCE;
    progressLabel.textContent = "0%";
    return;
  }

  const percent = Math.round((done / total) * 100);
  const offset = RING_CIRCUMFERENCE - (percent / 100) * RING_CIRCUMFERENCE;
  ringFill.style.strokeDashoffset = offset;
  progressLabel.textContent = percent + "%";
}

// ----- Event: submit form tambah tugas -----
addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(taskInput.value);
  taskInput.value = "";
  taskInput.focus();
});

// ----- Event: klik tombol filter -----
filtersNav.addEventListener("click", (e) => {
  const btn = e.target.closest(".tabs__btn");
  if (!btn) {
    return;
  }

  currentFilter = btn.dataset.filter;

  const allButtons = filtersNav.querySelectorAll(".tabs__btn");
  allButtons.forEach((b) => b.classList.remove("is-active"));
  btn.classList.add("is-active");

  renderTasks();
});

// ----- Event: hapus tugas yang sudah selesai -----
clearCompletedBtn.addEventListener("click", clearCompletedTasks);

// ----- Inisialisasi aplikasi saat halaman dimuat -----
function init() {
  showTodayDate();
  loadTasks();
  renderTasks();
}

init();
