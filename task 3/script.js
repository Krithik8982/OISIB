
document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskForm = document.getElementById('taskForm');
    const taskTitle = document.getElementById('taskTitle');
    const taskDesc = document.getElementById('taskDesc');
    const taskIdField = document.getElementById('taskId');
    const saveBtn = document.getElementById('saveBtn');

    const pendingList = document.getElementById('pendingList');
    const completedList = document.getElementById('completedList');
    const tabBtns = document.querySelectorAll('.tab-btn');

    // State
    let tasks = JSON.parse(localStorage.getItem('todo_tasks')) || [];
    let currentTab = 'pending';

    // Init
    renderTasks();

    // Event Listeners
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // UI Update
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Logic Update
            currentTab = btn.dataset.tab;
            document.querySelectorAll('.task-list').forEach(l => l.classList.remove('active-list'));
            if (currentTab === 'pending') pendingList.classList.add('active-list');
            else completedList.classList.add('active-list');

            renderTasks();
        });
    });

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = taskTitle.value.trim();
        const desc = taskDesc.value.trim();
        const id = taskIdField.value;

        if (!title || !desc) {
            alert('Please fill out all fields');
            return;
        }

        if (id) {
            // Edit existing
            const index = tasks.findIndex(t => t.id === parseInt(id));
            if (index !== -1) {
                tasks[index].title = title;
                tasks[index].description = desc;
                // Don't change status or timestamp on simple edit
            }
            // Reset form mode
            saveBtn.textContent = 'Save';
            taskIdField.value = '';
        } else {
            // Add new
            const newTask = {
                id: Date.now(),
                title: title,
                description: desc,
                completed: false,
                timestamp: new Date().toLocaleString()
            };
            tasks.push(newTask);

            // Switch to pending tab
            if (currentTab !== 'pending') {
                currentTab = 'pending';
                tabBtns.forEach(b => {
                    b.classList.remove('active');
                    if (b.dataset.tab === 'pending') b.classList.add('active');
                });
                document.querySelectorAll('.task-list').forEach(l => l.classList.remove('active-list'));
                pendingList.classList.add('active-list');
            }
        }

        saveData();
        renderTasks();
        taskForm.reset();
    });

    // Functions
    function saveData() {
        localStorage.setItem('todo_tasks', JSON.stringify(tasks));
    }

    function renderTasks() {
        pendingList.innerHTML = '';
        completedList.innerHTML = '';

        tasks.forEach(task => {
            const item = createTaskElement(task);
            if (task.completed) {
                completedList.appendChild(item);
            } else {
                pendingList.appendChild(item);
            }
        });
    }

    function createTaskElement(task) {
        const div = document.createElement('div');
        div.className = 'task-item';

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'actions';

        if (!task.completed) {
            // Edit Button
            const editBtn = document.createElement('button');
            editBtn.className = 'btn-edit';
            editBtn.innerHTML = 'Edit';
            editBtn.onclick = () => loadTaskForEdit(task.id);
            actionsDiv.appendChild(editBtn);

            // Complete Button
            const checkBtn = document.createElement('button');
            checkBtn.className = 'btn-check';
            checkBtn.innerHTML = 'Done';
            checkBtn.onclick = () => toggleTaskStatus(task.id);
            actionsDiv.appendChild(checkBtn);
        } else {
            // Undo Button (optional, but good UX)
            const undoBtn = document.createElement('button');
            undoBtn.className = 'btn-edit'; // Re-use style
            undoBtn.innerHTML = 'Undo';
            undoBtn.onclick = () => toggleTaskStatus(task.id);
            actionsDiv.appendChild(undoBtn);
        }

        // Delete Button
        const delBtn = document.createElement('button');
        delBtn.className = 'btn-danger';
        delBtn.innerHTML = 'X';
        delBtn.onclick = () => deleteTask(task.id);
        actionsDiv.appendChild(delBtn);

        div.innerHTML = `
            <div class="task-title">
                <h3>${escapeHtml(task.title)}</h3>
                <small style="color: #999; font-size: 0.8rem;">${task.timestamp}</small>
            </div>
            <p>${escapeHtml(task.description)}</p>
        `;

        div.appendChild(actionsDiv);
        return div;
    }

    function toggleTaskStatus(id) {
        const index = tasks.findIndex(t => t.id === id);
        if (index !== -1) {
            tasks[index].completed = !tasks[index].completed;
            // Update timestamp on status change? Optional. Keeping creation time for now.
            saveData();
            renderTasks();
        }
    }

    function deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            tasks = tasks.filter(t => t.id !== id);
            saveData();
            renderTasks();
        }
    }

    function loadTaskForEdit(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            taskTitle.value = task.title;
            taskDesc.value = task.description;
            taskIdField.value = task.id;
            saveBtn.textContent = 'Update';

            // Optional: scroll to form
            taskForm.scrollIntoView({ behavior: 'smooth' });
        }
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});
