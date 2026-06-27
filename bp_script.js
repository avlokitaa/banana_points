const app = document.getElementById('app-container');
let state = { tasks: [], rewards: [], points: 0, activeReward: "" };
let timerSeconds = 0;
let timerInterval = null;

function render() {
    if (!window.currentScreen) window.currentScreen = 'welcome';
    
    // 1. WELCOME SCREEN
    if (window.currentScreen === 'welcome') {
        app.innerHTML = `
            <div class="screen" style="margin-top: 15vh;">
                <img src="cutebanana.png" alt="Banana Logo" style="width: 150px; height: auto; margin-bottom: 20px;">
                <h1>Banana Points</h1>
                <button onclick="navigate('setup')">Click to Start</button>
                <br>
                <button onclick="navigate('manual')" style="background: transparent; border: 1px solid var(--yellow); color: var(--yellow); margin-top: 15px;">📖 User Manual</button>
            </div>
        `;
    } 
    // 2. USER MANUAL SCREEN (NEW)
    else if (window.currentScreen === 'manual') {
        app.innerHTML = `
            <div class="screen">
                <div style="text-align: left; margin-bottom: 10px;">
                    <button onclick="navigate('welcome')" style="background: transparent; color: var(--yellow); padding: 5px; font-size: 1rem;">
                        &larr; Back to Home
                    </button>
                </div>
                <h2>📖 How to Play</h2>
                
                <div class="manual-box">
                    <h3>1. Set Your Goals & Rewards</h3>
                    <p>Start by adding the tasks you need to finish (e.g., "Read Chapter 1"). Because of the Banana Points system, you <b>must enter an even number of tasks</b>. Then, add the rewards you want to earn (e.g., "Watch YouTube", "Play a game").</p>
                </div>
                
                <div class="manual-box">
                    <h3>2. The Adventure Map</h3>
                    <p>Your tasks are converted into a Level-Up Map. You can only unlock and click the <b>glowing yellow node</b>. Future levels remain locked until you beat the current one.</p>
                </div>
                
                <div class="manual-box">
                    <h3>3. The Pomodoro Reward</h3>
                    <p>Every time you clear 2 levels (2 Banana Points), you unlock a reward phase! Pick your reward, set a timer (5 to 60 minutes), and enjoy your break. The map will be hidden until your break is over.</p>
                </div>
            </div>
        `;
    }
    // 3. SETUP SCREEN
    else if (window.currentScreen === 'setup') {
        app.innerHTML = `
            <div class="screen">
                <div style="text-align: left; margin-bottom: 10px;">
                    <button onclick="navigate('welcome')" style="background: transparent; color: var(--yellow); padding: 5px; font-size: 1rem;">
                        &larr; Back
                    </button>
                </div>
                <h2>Setup Your Journey</h2>
                <div class="card">
                    <input type="text" id="rInput" placeholder="Add a reward...">
                    <button onclick="addItem('reward')">Add Reward</button>
                    <ul id="rList"></ul>
                </div>
                <div class="card">
                    <input type="text" id="tInput" placeholder="Add a task level...">
                    <button onclick="addItem('task')">Add Task</button>
                    <ul id="tList"></ul>
                </div>
                <button onclick="checkAndStart()" style="width: 100%; margin-top: 15px;">Begin Adventure</button>
            </div>
        `;
    } 
    // 4. DASHBOARD / MAP SCREEN
    else if (window.currentScreen === 'dashboard') {
        app.innerHTML = `
            <div class="screen">
                <h2>🍌 Points: ${state.points}</h2>
                <p style="color: #ccc; margin-bottom: 20px;">Click the glowing node to clear the level!</p>
                
                <div id="taskListDisplay"></div>
                
                <hr style="border-color: rgba(255,255,255,0.1); margin: 30px 0;">
                <button onclick="tryFinishAdventure()" style="background: transparent; border: 2px solid var(--yellow); color: var(--yellow);">End Adventure</button>
            </div>
        `;
        renderMap(); // Calls the new Map function
    }
    // 5. REWARD SELECTION SCREEN
    else if (window.currentScreen === 'rewardSelection') {
        app.innerHTML = `
            <div class="screen" style="margin-top: 5vh;">
                <h1 style="color: var(--yellow);">🎉 Level Up! 🎉</h1>
                <p style="font-size: 1.2rem;">You earned 2 Banana Points.</p>
                <div class="card" style="text-align: center;">
                    <h3>Choose your reward:</h3>
                    ${state.rewards.map(r => `<button class="reward-btn" onclick="selectReward('${r}')">${r}</button>`).join('')}
                </div>
                <button onclick="navigate('dashboard')" style="background: transparent; border: 1px solid var(--yellow); color: var(--yellow); margin-top: 20px;">Save for later</button>
            </div>
        `;
    }
    // 6. TIMER SETUP SCREEN
    else if (window.currentScreen === 'timerSetup') {
        app.innerHTML = `
            <div class="screen" style="margin-top: 10vh;">
                <h2 style="color: var(--yellow);">${state.activeReward}</h2>
                <p>How long do you want to enjoy this reward?</p>
                <div style="margin-top: 30px;">
                    <button class="time-btn" onclick="startTimer(5)">5<br>Min</button>
                    <button class="time-btn" onclick="startTimer(10)">10<br>Min</button>
                    <button class="time-btn" onclick="startTimer(15)">15<br>Min</button>
                    <button class="time-btn" onclick="startTimer(30)">30<br>Min</button>
                    <button class="time-btn" onclick="startTimer(60)">1<br>Hour</button>
                </div>
            </div>
        `;
    }
    // 7. ACTIVE TIMER SCREEN
    else if (window.currentScreen === 'activeTimer') {
        app.innerHTML = `
            <div class="screen" style="margin-top: 15vh;">
                <h2>Enjoy your break!</h2>
                <p style="font-size: 1.5rem; color: #ccc;">${state.activeReward}</p>
                <div id="timerDisplay" class="timer-text">--:--</div>
                <button onclick="endTimer()" style="background: transparent; border: 1px solid var(--yellow); color: var(--yellow);">Skip Break / Back to Work</button>
            </div>
        `;
    }
    // 8. FINISH SCREEN
    else if (window.currentScreen === 'finish') {
        app.innerHTML = `
            <div class="screen" style="margin-top: 10vh;">
                <h1>Adventure Complete!</h1>
                <p>What would you like to do next?</p>
                <button onclick="navigate('setup')">Add More Levels</button>
                <button onclick="resetApp()">Start New Adventure</button>
            </div>
        `;
    }
}

// --- NAVIGATION & ADD LOGIC ---
function navigate(screen) {
    window.currentScreen = screen;
    render();
}

function addItem(type) {
    if(type === 'reward') {
        let input = document.getElementById('rInput');
        if(!input.value.trim()) return alert("Please enter a reward!"); 
        state.rewards.push(input.value);
        document.getElementById('rList').innerHTML += `<li>${input.value}</li>`;
        input.value = ''; 
    } else {
        let input = document.getElementById('tInput');
        if(!input.value.trim()) return alert("Please enter a task!"); 
        state.tasks.push({ name: input.value, completed: false });
        document.getElementById('tList').innerHTML += `<li>${input.value}</li>`;
        input.value = ''; 
    }
}

function checkAndStart() {
    if(state.tasks.length === 0) return alert("Add some tasks first!");
    if(state.tasks.length % 2 !== 0) {
        return alert("Please add an even number of tasks (e.g., 2, 4, 6) for the reward system!");
    }
    navigate('dashboard');
}

// --- THE NEW MAP RENDERER ---
function renderMap() {
    const container = document.getElementById('taskListDisplay');
    
    // Find the index of the FIRST task that is not completed
    const activeLevelIndex = state.tasks.findIndex(t => !t.completed);

    let mapHtml = '<div class="map-container">';

    state.tasks.forEach((task, index) => {
        let statusClass = '';
        let clickEvent = '';

        if (task.completed) {
            statusClass = 'node-completed'; // Done
        } else if (index === activeLevelIndex) {
            statusClass = 'node-active'; // Next to do
            clickEvent = `onclick="completeTask(${index})"`; // ONLY this one is clickable
        } else {
            statusClass = 'node-locked'; // Future levels
        }

        mapHtml += `
            <div class="map-node-wrapper">
                <div class="map-node ${statusClass}" ${clickEvent}>
                    ${index + 1}
                    <div class="node-label">${task.name}</div>
                </div>
            </div>
        `;
    });

    mapHtml += '</div>';
    container.innerHTML = mapHtml;
}

// --- GAMEPLAY LOGIC ---
function completeTask(i) {
    state.tasks[i].completed = true;
    state.points++;
    
    if(state.points > 0 && state.points % 2 === 0) {
        navigate('rewardSelection');
    } else {
        render(); 
    }
}

function tryFinishAdventure() {
    const incompleteTasks = state.tasks.filter(t => !t.completed);
    if (incompleteTasks.length > 0) {
        alert("Hold on! You still have " + incompleteTasks.length + " level(s) left to clear.");
    } else {
        navigate('finish');
    }
}

function resetApp() {
    state = { tasks: [], rewards: [], points: 0, activeReward: "" }; 
    clearInterval(timerInterval);
    navigate('welcome');
}

// --- POMODORO TIMER LOGIC ---
function selectReward(rewardName) {
    state.activeReward = rewardName;
    navigate('timerSetup');
}

function startTimer(minutes) {
    timerSeconds = minutes * 60;
    navigate('activeTimer'); 
    clearInterval(timerInterval); 
    updateTimerUI(); 
    
    timerInterval = setInterval(() => {
        timerSeconds--;
        updateTimerUI();
        if (timerSeconds <= 0) endTimer(true); 
    }, 1000);
}

function updateTimerUI() {
    const display = document.getElementById('timerDisplay');
    if (display) {
        const m = Math.floor(timerSeconds / 60).toString().padStart(2, '0');
        const s = (timerSeconds % 60).toString().padStart(2, '0');
        display.innerText = `${m}:${s}`;
    }
}

function endTimer(finishedNaturally = false) {
    clearInterval(timerInterval);
    if (finishedNaturally) alert("Time's up! Back to the adventure 💪");
    navigate('dashboard');
}

// INITIAL RENDER
render();