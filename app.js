const columns = document.querySelectorAll(".column");
const modalOverlay = document.querySelector(".modal-overlay");
const taskForm = document.getElementById("taskForm");
const modalTitle = document.getElementById("modalTitle");
const titleInput = document.getElementById("taskTitle");
const descInput = document.getElementById("taskDescription");
const addTaskBtn = document.getElementById("addTaskBtn");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editTaskId = null;


const saveTasks = () =>
  localStorage.setItem("tasks", JSON.stringify(tasks));

const generateId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2);


function renderTasks() {
  document.querySelectorAll(".task-list").forEach(list => list.innerHTML = "");

  const search = searchInput.value.toLowerCase();
  const filter = filterSelect.value;

  tasks.forEach(task => {
    if (
      !task.title.toLowerCase().includes(search) ||
      (filter !== "all" && task.status !== filter)
    ) return;

    const taskEl = document.createElement("div");
    taskEl.className = "task";
    taskEl.draggable = true;
    taskEl.dataset.id = task.id;

    taskEl.innerHTML = `
      <strong>${task.title}</strong>
      <small>${new Date(task.created).toLocaleString()}</small>
      <p>${task.description}</p>
      <div class="actions">
        <button data-edit>Edit </button>
        <button data-delete> Delete</button>
      </div>
    `;

    taskEl.addEventListener("dragstart", () => {
      taskEl.classList.add("dragging");
    });

    taskEl.addEventListener("dragend", () => {
      taskEl.classList.remove("dragging");
    });

    taskEl.querySelector("[data-edit]").onclick = () => openEditModal(task);
    taskEl.querySelector("[data-delete]").onclick = () => deleteTask(task.id);

    document
      .querySelector(`.column[data-status="${task.status}"] .task-list`)
      .appendChild(taskEl);
  });
}


columns.forEach(column => {
  column.addEventListener("dragover", e => {
    e.preventDefault();
  });

  column.addEventListener("drop", e => {
    const dragged = document.querySelector(".dragging");
    if (!dragged) return;

    const task = tasks.find(t => t.id === dragged.dataset.id);
    task.status = column.dataset.status;
    saveTasks();
    renderTasks();
  });
});


function openAddModal() {
  editTaskId = null;
  modalTitle.textContent = "Add Task";
  taskForm.reset();
  modalOverlay.classList.remove("hidden");
}

function openEditModal(task) {
  editTaskId = task.id;
  modalTitle.textContent = "Edit Task";
  titleInput.value = task.title;
  descInput.value = task.description;
  modalOverlay.classList.remove("hidden");
}

function closeModal() {
  modalOverlay.classList.add("hidden");
}

modalOverlay.addEventListener("click", e => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});


taskForm.addEventListener("submit", e => {
  e.preventDefault();

  if (!titleInput.value.trim()) return;

  if (editTaskId) {
    const task = tasks.find(t => t.id === editTaskId);
    task.title = titleInput.value;
    task.description = descInput.value;
  } else {
    tasks.push({
      id: generateId(),
      title: titleInput.value,
      description: descInput.value,
      status: "todo",
      created: Date.now()
    });
  }

  saveTasks();
  closeModal();
  renderTasks();
});

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}


addTaskBtn.onclick = openAddModal;
searchInput.oninput = renderTasks;
filterSelect.onchange = renderTasks;


renderTasks();