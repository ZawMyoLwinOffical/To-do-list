document.addEventListener("DOMContentLoaded", () => {
    // --- DOM Elements ---
    const DOM = {
        welcomeScreen: document.getElementById("welcome-screen"),
        appContainer: document.getElementById("app-container"),
        userNameInput: document.getElementById("userNameInput"),
        userBirthdayInput: document.getElementById("userBirthdayInput"),
        saveUserBtn: document.getElementById("saveUserBtn"),
        userNameDisplay: document.getElementById("userNameDisplay"),
        taskInput: document.getElementById("taskInput"),
        taskList: document.getElementById("taskList"),
        emptyState: document.getElementById("emptyState"),
        completeMessage: document.getElementById("completeMessage"),
        filterSelect: document.getElementById("filterSelect"),
        prioritySelect: document.getElementById("prioritySelect"),
        levelDisplay: document.getElementById("level"),
        xpBar: document.getElementById("xpBar"),
        pointsDisplay: document.getElementById("pointsDisplay"),
        themeToggleBtn: document.getElementById("themeToggle"),
        soundToggleBtn: document.getElementById("soundToggle"),
        resetAccountBtn: document.getElementById("resetAccountBtn"),
        addTaskBtn: document.getElementById("addTaskBtn"),
        confirmationModal: document.getElementById("confirmationModal"),
        confirmResetBtn: document.getElementById("confirmResetBtn"),
        cancelResetBtn: document.getElementById("cancelResetBtn"),
        greetingMessage: document.getElementById("greetingMessage"),
        dailyStreakDisplay: document.getElementById("dailyStreakDisplay"),
        // New Dashboard Elements
        dashboardToggleBtn: document.getElementById("dashboardToggleBtn"),
        taskListContainer: document.getElementById("taskListContainer"),
        dashboardContainer: document.getElementById("dashboardContainer"),
        mainTitle: document.getElementById("mainTitle"),
        completionRateBar: document.getElementById("completionRateBar"),
        completionRateText: document.getElementById("completionRateText"),
        priorityBreakdown: document.getElementById("priorityBreakdown"),
        dashboardLevel: document.getElementById("dashboardLevel"),
        dashboardStreak: document.getElementById("dashboardStreak"),
    };

    // --- Global State ---
    let user = {};
    let userStats = {
        level: 1,
        xp: 0,
        dailyStreak: 0,
        lastCompletionDate: null
    };
    let points = 0;
    let tasks = [];
    let soundEnabled = true;
    let messageTimeout;

    // --- Persistence Functions ---
    const saveState = () => {
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("userStats", JSON.stringify(userStats));
        localStorage.setItem("points", points.toString());
        localStorage.setItem("tasks", JSON.stringify(tasks));
        localStorage.setItem("soundEnabled", soundEnabled.toString());
    };

    const loadAppState = () => {
        const storedUser = localStorage.getItem("user");
        const storedUserStats = localStorage.getItem("userStats");
        const storedPoints = localStorage.getItem("points");
        const storedTasks = localStorage.getItem("tasks");
        const storedSoundEnabled = localStorage.getItem("soundEnabled");
        const savedTheme = localStorage.getItem("theme") || "dark";

        if (storedUser) user = JSON.parse(storedUser);
        if (storedUserStats) userStats = JSON.parse(storedUserStats);
        if (storedPoints) points = parseInt(storedPoints);
        if (storedTasks) tasks = JSON.parse(storedTasks);
        if (storedSoundEnabled !== null) soundEnabled = storedSoundEnabled === "true";

        if (userStats.lastCompletionDate) {
            const lastDate = new Date(userStats.lastCompletionDate);
            const today = new Date();
            const diffTime = today - lastDate;
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays > 1) {
                userStats.dailyStreak = 0;
            }
        }

        document.body.className = savedTheme;
        updateUI();
    };

    // --- User & App Initialization ---
    const checkUser = () => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            DOM.welcomeScreen.classList.add("hidden");
            DOM.appContainer.classList.remove("hidden");
            loadAppState();
            checkBirthday();
        } else {
            DOM.welcomeScreen.classList.remove("hidden");
            DOM.appContainer.classList.add("hidden");
        }
    };

    const saveUser = () => {
        const name = DOM.userNameInput.value.trim();
        const birthday = DOM.userBirthdayInput.value;
        if (!name || !birthday) {
            showMessage("Please enter both your name and birthday.", "error");
            return;
        }
        user = {
            name,
            birthday
        };
        saveState();

        DOM.welcomeScreen.classList.add("hidden");
        DOM.appContainer.classList.remove("hidden");
        loadAppState();
    };

    const resetAccount = () => {
        localStorage.clear();
        window.location.reload();
    };

    const checkBirthday = () => {
        const today = new Date();
        const userBirthday = new Date(user.birthday);

        if (today.getMonth() === userBirthday.getMonth() && today.getDate() === userBirthday.getDate()) {
            const lastGiftYear = parseInt(localStorage.getItem("lastBirthdayGiftYear")) || 0;
            if (today.getFullYear() > lastGiftYear) {
                points += 100;
                saveState();
                updateUI();
                localStorage.setItem("lastBirthdayGiftYear", today.getFullYear().toString());
                showBirthdayMessage();
            }
        }
    };

    // --- UI Update Functions ---
    const updateUI = () => {
        updateGreeting();
        DOM.userNameDisplay.textContent = user.name;
        updateXPBar();
        updatePointsDisplay();
        updateDailyStreak();
        renderTasks();
        updateThemeButton();
        updateSoundButton();
    };

    const updateGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) DOM.greetingMessage.textContent = 'Good morning';
        else if (hour < 18) DOM.greetingMessage.textContent = 'Good afternoon';
        else DOM.greetingMessage.textContent = 'Good evening';
    };

    const updateXPBar = () => {
        DOM.levelDisplay.textContent = userStats.level;
        DOM.xpBar.style.width = `${userStats.xp}%`;
    };

    const updatePointsDisplay = () => {
        DOM.pointsDisplay.textContent = points;
    };

    const updateDailyStreak = () => {
        DOM.dailyStreakDisplay.textContent = userStats.dailyStreak;
    };

    const updateThemeButton = () => {
        const isLight = document.body.classList.contains("light");
        DOM.themeToggleBtn.innerHTML = isLight ? "🌙" : "☀️";
    };

    const updateSoundButton = () => {
        DOM.soundToggleBtn.innerHTML = soundEnabled ? "🔊" : "🔇";
    };

    // --- Simple pop-up message for 5 seconds ---
    const showMessage = (text, type = "success") => {
        if (messageTimeout) clearTimeout(messageTimeout);

        DOM.completeMessage.textContent = text;
        DOM.completeMessage.className = `fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full shadow-lg pointer-events-none z-50 max-w-md text-center ${type}`;
        DOM.completeMessage.style.display = "block";

        messageTimeout = setTimeout(() => {
            DOM.completeMessage.style.display = "none";
        }, 5000);
    };

    // --- Task Functions ---
    const generateId = () => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    };

    const addTask = (event) => {
        if (event) event.preventDefault();

        const text = DOM.taskInput.value.trim();
        const priority = DOM.prioritySelect.value;
        if (!text) return;

        const timestamp = new Date().toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
        });
        tasks.push({
            id: generateId(),
            text,
            done: false,
            time: timestamp,
            pinned: false,
            priority
        });
        DOM.taskInput.value = "";
        saveState();
        renderTasks();
    };

    const deleteTask = (id) => {
        const taskItem = DOM.taskList.querySelector(`li[data-task-id="${id}"]`);
        if (taskItem) {
            taskItem.classList.add('fade-out-item');
            taskItem.addEventListener('animationend', () => {
                tasks = tasks.filter(task => task.id !== id);
                saveState();
                renderTasks();
            });
        }
    };

    const toggleTask = (id) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.done = !task.done;
            if (task.done) {
                gainXP(10);
                points += 5;
                updateStreak();
                showCompletionMessage(task.text);
            }
            saveState();
            renderTasks();
        }
    };

    const pinTask = (id) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.pinned = !task.pinned;
            saveState();
            renderTasks();
        }
    };

    const editTask = (id) => {
        const task = tasks.find(t => t.id === id);
        if (!task || task.done) return;

        const listItem = DOM.taskList.querySelector(`li[data-task-id="${id}"]`);
        if (!listItem) return;

        const taskTextSpan = listItem.querySelector('.task-text');
        const originalText = taskTextSpan.textContent;

        const input = document.createElement('input');
        input.type = 'text';
        input.value = originalText;
        input.className = 'flex-1 p-2 rounded-xl edit-input focus:outline-none bg-gray-700 text-white';

        taskTextSpan.replaceWith(input);
        input.focus();

        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText && newText !== originalText) {
                task.text = newText;
                saveState();
            }
            renderTasks();
        };

        input.addEventListener('blur', saveEdit);
        input.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                saveEdit();
            }
        });
    };

    const renderTasks = () => {
        const filter = DOM.filterSelect.value;
        const isLightMode = document.body.classList.contains('light');

        const sortedTasks = tasks.sort((a, b) => {
            if (a.pinned !== b.pinned) return b.pinned - a.pinned;
            if (a.done !== b.done) return a.done - b.done;
            const priorityOrder = {
                'high': 3,
                'medium': 2,
                'low': 1
            };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });

        const filteredTasks = sortedTasks.filter(task => {
            if (filter === "today") return isToday(task.time);
            if (filter === "high") return task.priority === "high";
            return true;
        });

        DOM.taskList.innerHTML = "";

        if (filteredTasks.length === 0) {
            DOM.emptyState.style.display = 'flex';
            DOM.taskList.appendChild(DOM.emptyState);
        } else {
            DOM.emptyState.style.display = 'none';

            filteredTasks.forEach(task => {
                const li = document.createElement("li");
                li.dataset.taskId = task.id;

                const baseBgClass = isLightMode ? 'bg-gray-100 text-gray-900' : 'bg-gray-700 text-white';
                const doneClass = task.done ? 'opacity-60' : '';
                const pinnedBorder = task.pinned ? 'border-l-4 border-violet-500' : '';

                li.className = `fade-in-item p-4 rounded-xl shadow-sm flex items-center justify-between transition ${doneClass} ${baseBgClass} ${pinnedBorder}`;

                const taskContentContainer = document.createElement("div");
                taskContentContainer.className = "task-container";
                const taskMainRow = document.createElement("div");
                taskMainRow.className = "task-main-row";
                const badge = document.createElement("span");
                badge.className = "priority-badge " +
                    (task.priority === "high" ? "priority-high" :
                        task.priority === "medium" ? "priority-med" : "priority-low");
                badge.title = `Priority: ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}`;

                const taskText = document.createElement("span");
                taskText.textContent = task.text;
                const taskTextColorClass = task.done ? 'text-gray-500 line-through' : (isLightMode ? 'text-gray-900' : 'text-white');
                taskText.className = `task-text ${taskTextColorClass}`;

                taskMainRow.appendChild(badge);
                taskMainRow.appendChild(taskText);

                const taskDateRow = document.createElement("span");
                taskDateRow.className = "task-date-row";
                taskDateRow.textContent = task.time;

                taskContentContainer.appendChild(taskMainRow);
                taskContentContainer.appendChild(taskDateRow);

                const actions = document.createElement("div");
                actions.className = "flex gap-2 items-center";

                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.checked = task.done;
                checkbox.className = "custom-checkbox";
                checkbox.setAttribute('aria-label', task.done ? `Mark task "${task.text}" as not done` : `Mark task "${task.text}" as done`);

                const pinBtn = document.createElement("button");
                pinBtn.innerHTML = task.pinned ? '<span class="no-wrap">📍</span>' : '<span class="no-wrap">📌</span>';
                pinBtn.className = "pin-btn text-xl text-yellow-400 opacity-60 hover:opacity-100 transition";
                pinBtn.setAttribute('aria-label', task.pinned ? 'Unpin task' : 'Pin task');

                const editBtn = document.createElement("button");
                editBtn.innerHTML = '<span class="no-wrap">✏️</span>';
                editBtn.className = "edit-btn text-xl text-blue-400 opacity-60 hover:opacity-100 transition";
                editBtn.setAttribute('aria-label', 'Edit task');

                const deleteBtn = document.createElement("button");
                deleteBtn.innerHTML = '<span class="no-wrap">🗑️</span>';
                deleteBtn.className = "delete-btn text-xl text-red-500 opacity-60 hover:opacity-100 transition";
                deleteBtn.setAttribute('aria-label', 'Delete task');

                if (task.done) {
                    editBtn.classList.add('hidden');
                    pinBtn.classList.add('hidden');
                }

                actions.appendChild(checkbox);
                actions.appendChild(pinBtn);
                actions.appendChild(editBtn);
                actions.appendChild(deleteBtn);

                li.appendChild(taskContentContainer);
                li.appendChild(actions);

                DOM.taskList.appendChild(li);
            });
        }
    };

    // --- Dashboard Functions ---
    const renderDashboard = () => {
        DOM.dashboardLevel.textContent = userStats.level;
        DOM.dashboardStreak.textContent = userStats.dailyStreak;

        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.done).length;
        const completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

        DOM.completionRateBar.style.width = `${completionPercentage}%`;
        DOM.completionRateText.textContent = `${completionPercentage.toFixed(0)}% of tasks completed (${completedTasks}/${totalTasks})`;

        const lowPriorityTasks = tasks.filter(t => t.priority === 'low').length;
        const mediumPriorityTasks = tasks.filter(t => t.priority === 'medium').length;
        const highPriorityTasks = tasks.filter(t => t.priority === 'high').length;

        DOM.priorityBreakdown.innerHTML = `
            <div class="flex justify-between items-center text-sm">
                <span>🟢 Low Priority</span>
                <span class="font-bold">${lowPriorityTasks}</span>
            </div>
            <div class="flex justify-between items-center text-sm">
                <span>🟠 Medium Priority</span>
                <span class="font-bold">${mediumPriorityTasks}</span>
            </div>
            <div class="flex justify-between items-center text-sm">
                <span>🔴 High Priority</span>
                <span class="font-bold">${highPriorityTasks}</span>
            </div>
        `;
    };

    const toggleDashboard = () => {
        const isDashboardVisible = DOM.dashboardContainer.classList.contains("hidden");
        if (isDashboardVisible) {
            DOM.taskListContainer.classList.add("hidden");
            DOM.dashboardContainer.classList.remove("hidden");
            DOM.dashboardToggleBtn.textContent = "📝 My Quests";
            DOM.mainTitle.textContent = "Dashboard";
            renderDashboard();
        } else {
            DOM.taskListContainer.classList.remove("hidden");
            DOM.dashboardContainer.classList.add("hidden");
            DOM.dashboardToggleBtn.textContent = "📊 Dashboard";
            DOM.mainTitle.textContent = "Your Quests";
        }
    };

    // --- Theme & Sound Functions ---
    const toggleTheme = () => {
        const isLight = document.body.classList.toggle("light");
        localStorage.setItem("theme", isLight ? "light" : "dark");
        renderTasks();
        updateThemeButton();
    };

    const toggleSound = () => {
        soundEnabled = !soundEnabled;
        saveState();
        updateSoundButton();
    };

    // --- Gamification Functions ---
    const showBirthdayMessage = () => {
        const birthdayMessage = `🎉 Happy Birthday, ${user.name}! You've received a 100-point gift! 🎂`;
        showMessage(birthdayMessage, "birthday");
    };

    const showCompletionMessage = (taskName) => {
        showMessage(`✅ Completed: "${taskName}"! 🎉`, "success");
    };

    const gainXP = (amount) => {
        userStats.xp += amount;
        if (userStats.xp >= 100) {
            userStats.xp -= 100;
            userStats.level++;
            showMessage(`🎉 Level Up! Welcome to Level ${userStats.level}`);
            showConfetti();
        }
        saveState();
        updateXPBar();
    };

    const updateStreak = () => {
        const today = new Date().toDateString();
        const lastDate = userStats.lastCompletionDate ? new Date(userStats.lastCompletionDate).toDateString() : null;

        if (lastDate === today) return;

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayString = yesterday.toDateString();

        if (lastDate === yesterdayString) {
            userStats.dailyStreak += 1;
        } else {
            userStats.dailyStreak = 1;
        }
        userStats.lastCompletionDate = new Date().toISOString();
        updateDailyStreak();
    };

    const showConfetti = () => {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: {
                y: 0.6
            },
        });
    };

    // --- Date Helpers ---
    const isToday = (dateString) => {
        const today = new Date();
        const date = new Date(dateString);
        return date.toDateString() === today.toDateString();
    };

    // --- Event Listeners ---
    const setupEventListeners = () => {
        DOM.saveUserBtn.addEventListener("click", saveUser);
        DOM.resetAccountBtn.addEventListener("click", () => DOM.confirmationModal.classList.remove("hidden"));
        DOM.confirmResetBtn.addEventListener("click", resetAccount);
        DOM.cancelResetBtn.addEventListener("click", () => DOM.confirmationModal.classList.add("hidden"));
        DOM.themeToggleBtn.addEventListener("click", toggleTheme);
        DOM.soundToggleBtn.addEventListener("click", toggleSound);
        DOM.addTaskBtn.addEventListener("click", addTask);
        DOM.taskInput.addEventListener("keyup", (event) => {
            if (event.key === "Enter") addTask(event);
        });
        DOM.filterSelect.addEventListener("change", renderTasks);
        DOM.taskList.addEventListener('click', handleTaskAction);
        // New Dashboard Toggle Button
        DOM.dashboardToggleBtn.addEventListener("click", toggleDashboard);
    };

    const handleTaskAction = (e) => {
        const listItem = e.target.closest('li');
        if (!listItem) return;

        const taskId = listItem.dataset.taskId;
        if (!taskId) return;

        e.stopPropagation();

        if (e.target.classList.contains('custom-checkbox')) {
            toggleTask(taskId);
        } else if (e.target.closest('.pin-btn')) {
            pinTask(taskId);
        } else if (e.target.closest('.edit-btn')) {
            editTask(taskId);
        } else if (e.target.closest('.delete-btn')) {
            deleteTask(taskId);
        }
    };

    // --- Initial Load ---
    checkUser();
    setupEventListeners();
});