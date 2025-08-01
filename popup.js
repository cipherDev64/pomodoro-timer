document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const timeDisplay = document.getElementById('time');
    const startStopBtn = document.getElementById('start-stop-btn');
    const resetBtn = document.getElementById('reset-btn');
    const pomodoroBtn = document.getElementById('pomodoro-btn');
    const shortBreakBtn = document.getElementById('short-break-btn');
    const longBreakBtn = document.getElementById('long-break-btn');
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeBtn = document.querySelector('.close-btn');
    const saveSettingsBtn = document.getElementById('save-settings-btn');
    const darkModeToggle = document.getElementById('dark-mode-toggle');

    // State variables
    let timer;
    let timeLeft;
    let isRunning = false;
    let currentMode = 'pomodoro';
    let durations = {
        pomodoro: 25,
        shortBreak: 5,
        longBreak: 15,
    };

    // --- Dark Mode ---
    const setDarkMode = (isDark) => {
        darkModeToggle.checked = isDark;
        if (isDark) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    };

    darkModeToggle.addEventListener('change', () => {
        chrome.storage.sync.set({ darkMode: darkModeToggle.checked });
        setDarkMode(darkModeToggle.checked);
    });

    // --- Helper Functions ---
    const updateDisplay = () => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.title = `${timeDisplay.textContent} - ${currentMode.charAt(0).toUpperCase() + currentMode.slice(1)}`;
    };

    const switchMode = (mode) => {
        currentMode = mode;
        stopTimer();
        timeLeft = durations[mode] * 60;
        updateDisplay();

        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`${mode.replace('B', '-b')}-btn`).classList.add('active');
    };

    const startTimer = () => {
        isRunning = true;
        startStopBtn.textContent = 'PAUSE';
        timer = setInterval(() => {
            timeLeft--;
            updateDisplay();
            if (timeLeft <= 0) {
                stopTimer();
                chrome.runtime.sendMessage({ command: 'timer-finished', mode: currentMode });
                if (currentMode === 'pomodoro') {
                    switchMode('shortBreak');
                } else {
                    switchMode('pomodoro');
                }
            }
        }, 1000);
    };

    const stopTimer = () => {
        isRunning = false;
        startStopBtn.textContent = 'START';
        clearInterval(timer);
    };

    // --- Event Listeners ---
    startStopBtn.addEventListener('click', () => {
        isRunning ? stopTimer() : startTimer();
    });

    resetBtn.addEventListener('click', () => {
        stopTimer();
        timeLeft = durations[currentMode] * 60;
        updateDisplay();
    });

    pomodoroBtn.addEventListener('click', () => switchMode('pomodoro'));
    shortBreakBtn.addEventListener('click', () => switchMode('shortBreak'));
    longBreakBtn.addEventListener('click', () => switchMode('longBreak'));

    // --- Settings Modal ---
    settingsBtn.addEventListener('click', () => {
        document.getElementById('pomodoro-duration').value = durations.pomodoro;
        document.getElementById('short-break-duration').value = durations.shortBreak;
        document.getElementById('long-break-duration').value = durations.longBreak;
        settingsModal.style.display = 'block';
    });

    closeBtn.addEventListener('click', () => {
        settingsModal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target == settingsModal) {
            settingsModal.style.display = 'none';
        }
    });

    saveSettingsBtn.addEventListener('click', () => {
        durations.pomodoro = parseInt(document.getElementById('pomodoro-duration').value, 10) || 25;
        durations.shortBreak = parseInt(document.getElementById('short-break-duration').value, 10) || 5;
        durations.longBreak = parseInt(document.getElementById('long-break-duration').value, 10) || 15;

        chrome.storage.sync.set({ durations }, () => {
            settingsModal.style.display = 'none';
            // If the user changes the duration for the current mode, update the timer
            if (!isRunning) {
                switchMode(currentMode);
            }
        });
    });

    // --- Initialization ---
    const init = () => {
        chrome.storage.sync.get(['durations', 'darkMode'], (result) => {
            if (result.durations) {
                durations = result.durations;
            }
            setDarkMode(result.darkMode || false);

            timeLeft = durations.pomodoro * 60;
            updateDisplay();
        });
    };

    init();
});
