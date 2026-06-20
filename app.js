// ==================== STATE MANAGEMENT ====================
const appState = {
    tasks: [],
    pomodoroSessions: [],
    currentTab: 'home',
    timerRunning: false,
    timerInterval: null,
    focusTime: 25,
    breakTime: 5,
    timeLeft: 25 * 60,
    isBreak: false,
    sessionsCount: 0,
    currentMonth: new Date(),
    selectedDate: null,
    chatMessages: [],
    darkMode: false,
    taskFilter: 'all'
};

const motivationalQuotes = [
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "The only way to do great work is to love what you do.",
    "Believe you can and you're halfway there.",
    "Don't watch the clock; do what it does. Keep going.",
    "The future depends on what you do today.",
    "Success is the sum of small efforts repeated day in and day out.",
    "Your limitation—it's only your imagination.",
    "Great things never come from comfort zones.",
    "Dream it. Believe it. Build it.",
    "Do something today that your future self will thank you for."
];

const subjects = [
    { name: 'Mathematics', hours: 8.5, total: 15, percentage: 56 },
    { name: 'Science', hours: 7, total: 12, percentage: 58 },
    { name: 'English', hours: 5.5, total: 10, percentage: 55 },
    { name: 'History', hours: 4, total: 8, percentage: 50 }
];

const studyData = [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 3 },
    { day: 'Wed', hours: 2 },
    { day: 'Thu', hours: 4 },
    { day: 'Fri', hours: 3.5 },
    { day: 'Sat', hours: 5 },
    { day: 'Sun', hours: 2.5 }
];

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadData();
    updateAllUI();
});

function initializeApp() {
    // Set dark mode based on system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        appState.darkMode = true;
        document.body.classList.add('dark-mode');
    }

    // Initialize with sample tasks
    appState.tasks = [
        {
            id: '1',
            title: 'Math - Chapter 5 Exercise',
            description: 'Complete all problems from 5.1 to 5.5',
            dueDate: new Date().toISOString().split('T')[0],
            priority: 'high',
            category: 'Homework',
            completed: false
        },
        {
            id: '2',
            title: 'English Essay Writing',
            description: 'Write a 500-word essay on Shakespeare',
            dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            priority: 'medium',
            category: 'Assignment',
            completed: false
        },
        {
            id: '3',
            title: 'Science Lab Report',
            description: 'Complete the photosynthesis experiment report',
            dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
            priority: 'high',
            category: 'Project',
            completed: false
        }
    ];

    // Initialize chat with welcome message
    appState.chatMessages = [
        {
            id: '1',
            text: 'Hi! 👋 I\'m your Study Buddy. I can help you with homework, explain concepts, solve problems, and answer any academic questions. What would you like help with today?',
            sender: 'buddy',
            timestamp: new Date()
        }
    ];

    updateDateDisplay();
}

function setupEventListeners() {
    // Navigation tabs
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.dataset.tab;
            switchTab(tab);
        });
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            appState.taskFilter = this.dataset.filter;
            renderPlannerTasks();
        });
    });

    // Priority buttons in modal
    document.querySelectorAll('.priority-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Time range buttons
    document.querySelectorAll('.time-range-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.time-range-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            updateProgressChart();
        });
    });
}

// ==================== NAVIGATION ====================
function switchTab(tabName) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    // Show selected screen
    document.getElementById(tabName).classList.add('active');

    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });

    appState.currentTab = tabName;

    // Update specific screens
    if (tabName === 'calendar') {
        renderCalendar();
    } else if (tabName === 'progress') {
        updateProgressChart();
        renderSubjectProgress();
    } else if (tabName === 'planner') {
        renderPlannerTasks();
    } else if (tabName === 'buddy') {
        renderChatMessages();
        document.getElementById('chatInput').focus();
    }
}

// ==================== HOME SCREEN ====================
function updateDateDisplay() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date().toLocaleDateString('en-US', options);
    document.querySelector('.date-display').textContent = today;
}

function updateHomeStats() {
    const todayTasks = appState.tasks.filter(t => t.dueDate === new Date().toISOString().split('T')[0]);
    const completedToday = todayTasks.filter(t => t.completed).length;
    
    document.getElementById('todayTasks').textContent = todayTasks.length;
    document.getElementById('completedTasks').textContent = completedToday;
    document.getElementById('todayHours').textContent = '0';
    
    renderHomeTasksList();
}

function renderHomeTasksList() {
    const container = document.getElementById('homeTasksList');
    const todayTasks = appState.tasks.filter(t => t.dueDate === new Date().toISOString().split('T')[0]);
    
    if (todayTasks.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 20px;">No tasks for today!</p>';
        return;
    }

    container.innerHTML = todayTasks.map(task => `
        <div class="task-card ${task.completed ? 'completed' : ''}">
            <div class="task-content">
                <div class="task-title ${task.completed ? 'completed' : ''}">${task.title}</div>
                <div class="task-meta">${task.dueDate}</div>
            </div>
            <div class="priority-badge ${task.priority}">${task.priority}</div>
        </div>
    `).join('');
}

// ==================== PLANNER SCREEN ====================
function openAddTaskModal() {
    document.getElementById('addTaskModal').classList.add('active');
    document.getElementById('taskTitle').focus();
}

function closeAddTaskModal() {
    document.getElementById('addTaskModal').classList.remove('active');
    resetTaskForm();
}

function resetTaskForm() {
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDesc').value = '';
    document.getElementById('taskDate').value = '';
    document.getElementById('taskCategory').value = 'Homework';
    document.querySelectorAll('.priority-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('.priority-btn[data-priority="medium"]').classList.add('active');
}

function addTask() {
    const title = document.getElementById('taskTitle').value.trim();
    if (!title) {
        alert('Please enter a task title');
        return;
    }

    const priority = document.querySelector('.priority-btn.active').dataset.priority;
    const task = {
        id: Date.now().toString(),
        title: title,
        description: document.getElementById('taskDesc').value,
        dueDate: document.getElementById('taskDate').value || new Date().toISOString().split('T')[0],
        priority: priority,
        category: document.getElementById('taskCategory').value,
        completed: false
    };

    appState.tasks.push(task);
    saveData();
    closeAddTaskModal();
    renderPlannerTasks();
    updateHomeStats();
}

function renderPlannerTasks() {
    const container = document.getElementById('plannerTasksList');
    let filteredTasks = appState.tasks;

    if (appState.taskFilter === 'completed') {
        filteredTasks = appState.tasks.filter(t => t.completed);
    } else if (appState.taskFilter === 'pending') {
        filteredTasks = appState.tasks.filter(t => !t.completed);
    }

    if (filteredTasks.length === 0) {
        container.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">
            ${appState.taskFilter === 'completed' ? 'No completed tasks yet' : appState.taskFilter === 'pending' ? 'All tasks completed! 🎉' : 'No tasks yet'}
        </p>`;
        return;
    }

    container.innerHTML = filteredTasks.map(task => `
        <div class="task-card ${task.completed ? 'completed' : ''}">
            <div class="task-content">
                <div class="task-title ${task.completed ? 'completed' : ''}">${task.title}</div>
                ${task.description ? `<div class="task-meta">${task.description}</div>` : ''}
                <div class="task-meta">${task.dueDate}</div>
            </div>
            <button class="check-button ${task.completed ? 'checked' : ''}" onclick="toggleTask('${task.id}')">
                ${task.completed ? '✓' : ''}
            </button>
        </div>
    `).join('');
}

function toggleTask(taskId) {
    const task = appState.tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveData();
        renderPlannerTasks();
        updateHomeStats();
    }
}

// ==================== POMODORO TIMER ====================
function toggleTimer() {
    appState.timerRunning = !appState.timerRunning;
    const btn = document.getElementById('startPauseBtn');
    btn.textContent = appState.timerRunning ? '⏸ Pause' : '▶ Start';

    if (appState.timerRunning) {
        appState.timerInterval = setInterval(updateTimer, 1000);
    } else {
        clearInterval(appState.timerInterval);
    }
}

function updateTimer() {
    if (appState.timeLeft > 0) {
        appState.timeLeft--;
        updateTimerDisplay();
    } else {
        // Time's up
        if (!appState.isBreak) {
            // Completed focus session
            appState.sessionsCount++;
            appState.isBreak = true;
            appState.timeLeft = appState.breakTime * 60;
        } else {
            // Break finished
            appState.isBreak = false;
            appState.timeLeft = appState.focusTime * 60;
        }
        updateTimerDisplay();
    }
}

function updateTimerDisplay() {
    const mins = Math.floor(appState.timeLeft / 60);
    const secs = appState.timeLeft % 60;
    document.getElementById('timerDisplay').textContent = 
        `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    
    document.getElementById('timerStatus').textContent = 
        appState.isBreak ? '☕ Break Time' : '📚 Focus Time';
    
    document.getElementById('sessionsCount').textContent = appState.sessionsCount;
    document.getElementById('totalFocusMinutes').textContent = appState.sessionsCount * appState.focusTime;
}

function resetTimer() {
    appState.timerRunning = false;
    appState.isBreak = false;
    appState.timeLeft = appState.focusTime * 60;
    clearInterval(appState.timerInterval);
    document.getElementById('startPauseBtn').textContent = '▶ Start';
    updateTimerDisplay();
}

function changeFocusTime(delta) {
    appState.focusTime = Math.max(1, appState.focusTime + delta);
    document.getElementById('focusTimeDisplay').textContent = appState.focusTime;
    if (!appState.timerRunning && !appState.isBreak) {
        appState.timeLeft = appState.focusTime * 60;
        updateTimerDisplay();
    }
}

function changeBreakTime(delta) {
    appState.breakTime = Math.max(1, appState.breakTime + delta);
    document.getElementById('breakTimeDisplay').textContent = appState.breakTime;
    if (!appState.timerRunning && appState.isBreak) {
        appState.timeLeft = appState.breakTime * 60;
        updateTimerDisplay();
    }
}

// ==================== CALENDAR ====================
function renderCalendar() {
    const year = appState.currentMonth.getFullYear();
    const month = appState.currentMonth.getMonth();
    
    document.getElementById('monthDisplay').textContent = 
        appState.currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    let html = '';
    
    // Empty cells
    for (let i = 0; i < firstDay; i++) {
        html += '<div class="day-cell"></div>';
    }
    
    // Days
    const today = new Date().toISOString().split('T')[0];
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isToday = dateStr === today;
        const isSelected = appState.selectedDate === dateStr;
        
        let className = 'day-cell';
        if (isToday) className += ' today';
        if (isSelected) className += ' active';
        
        html += `<div class="${className}" onclick="selectDate('${dateStr}')">${day}</div>`;
    }
    
    document.getElementById('calendarDays').innerHTML = html;
    renderCalendarEvents();
}

function selectDate(dateStr) {
    appState.selectedDate = dateStr;
    renderCalendar();
    renderCalendarEvents();
}

function renderCalendarEvents() {
    const container = document.getElementById('eventsList');
    const title = document.getElementById('eventsTitle');
    
    if (!appState.selectedDate) {
        title.textContent = 'Select a date to view events';
        container.innerHTML = '';
        return;
    }

    const date = new Date(appState.selectedDate);
    title.textContent = `Events on ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

    const events = appState.tasks.filter(t => t.dueDate === appState.selectedDate);
    
    if (events.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 20px;">No events on this date</p>';
        return;
    }

    container.innerHTML = events.map(event => `
        <div class="event-card">
            <div class="event-title">${event.title}</div>
            ${event.description ? `<div class="event-meta">${event.description}</div>` : ''}
            <div class="event-type">${event.category}</div>
        </div>
    `).join('');
}

function previousMonth() {
    appState.currentMonth.setMonth(appState.currentMonth.getMonth() - 1);
    renderCalendar();
}

function nextMonth() {
    appState.currentMonth.setMonth(appState.currentMonth.getMonth() + 1);
    renderCalendar();
}

// ==================== PROGRESS ====================
function updateProgressChart() {
    const container = document.getElementById('studyChart');
    const maxHours = Math.max(...studyData.map(d => d.hours));
    
    container.innerHTML = studyData.map(data => `
        <div class="chart-bar" style="height: ${(data.hours / maxHours) * 100}%">
            <div class="chart-bar-value">${data.hours}h</div>
            <div class="chart-bar-label">${data.day}</div>
        </div>
    `).join('');

    const totalHours = studyData.reduce((sum, d) => sum + d.hours, 0);
    const avgHours = (totalHours / studyData.length).toFixed(1);
    
    document.getElementById('totalHours').textContent = totalHours.toFixed(1);
    document.getElementById('avgHours').textContent = avgHours;
    document.getElementById('tasksCompleted').textContent = appState.tasks.filter(t => t.completed).length;
}

function renderSubjectProgress() {
    const container = document.getElementById('subjectProgress');
    
    container.innerHTML = subjects.map(subject => `
        <div class="subject-card">
            <div class="subject-header">
                <div class="subject-name">${subject.name}</div>
                <div class="subject-hours">${subject.hours}h / ${subject.total}h</div>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${subject.percentage}%"></div>
            </div>
            <div class="subject-stats">
                <span>${subject.percentage}% complete</span>
                <span>${subject.total - subject.hours}h remaining</span>
            </div>
        </div>
    `).join('');
}

// ==================== STUDY BUDDY ====================
function renderChatMessages() {
    const container = document.getElementById('chatMessages');
    
    container.innerHTML = appState.chatMessages.map(msg => `
        <div class="message ${msg.sender}">
            <div class="message-bubble">
                <div>${msg.text}</div>
                <div class="message-time">${msg.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
        </div>
    `).join('');

    container.scrollTop = container.scrollHeight;
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendChatMessage();
    }
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    
    if (!text) return;

    // Add user message
    appState.chatMessages.push({
        id: Date.now().toString(),
        text: text,
        sender: 'user',
        timestamp: new Date()
    });

    input.value = '';
    renderChatMessages();

    // Simulate AI response
    setTimeout(() => {
        const responses = [
            'Great question! Let me break this down for you step by step...',
            'I can help you with that! Here\'s what you need to know...',
            'That\'s an important concept. Let me explain it in a simple way...',
            'Perfect! I\'ll walk you through the solution...',
            'Interesting! Here\'s how to approach this problem...',
            'Absolutely! Let me provide a detailed explanation...',
            'That\'s a common question! Here\'s the answer...'
        ];

        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        appState.chatMessages.push({
            id: (Date.now() + 1).toString(),
            text: randomResponse,
            sender: 'buddy',
            timestamp: new Date()
        });

        renderChatMessages();
    }, 500);
}

// ==================== DATA PERSISTENCE ====================
function saveData() {
    localStorage.setItem('studyflowTasks', JSON.stringify(appState.tasks));
    localStorage.setItem('studyflowSessions', JSON.stringify(appState.pomodoroSessions));
}

function loadData() {
    const tasks = localStorage.getItem('studyflowTasks');
    const sessions = localStorage.getItem('studyflowSessions');
    
    if (tasks) appState.tasks = JSON.parse(tasks);
    if (sessions) appState.pomodoroSessions = JSON.parse(sessions);
}

// ==================== UI UPDATES ====================
function updateAllUI() {
    updateDateDisplay();
    updateHomeStats();
    updateTimerDisplay();
    renderPlannerTasks();
    renderChatMessages();
    
    // Set a random motivational quote
    const quote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
    document.getElementById('motivationalQuote').textContent = `"${quote}"`;
}

// Update UI periodically
setInterval(() => {
    if (appState.currentTab === 'home') {
        updateHomeStats();
    }
}, 5000);
