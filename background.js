// This script runs in the background to handle notifications.
chrome.runtime.onMessage.addListener((request) => {
    if (request.command === 'timer-finished') {
        let message = `Time for a ${request.mode === 'pomodoro' ? 'short break' : 'new session'}!`;

        chrome.notifications.create({
            type: 'basic',
            title: 'Pomodoro Timer',
            message: message,
            priority: 2
            // Note: iconUrl is removed for a minimalist design.
        });
    }
});

// Set initial storage values when the extension is first installed.
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.sync.get(['durations', 'darkMode'], (result) => {
        if (!result.durations) {
            chrome.storage.sync.set({
                durations: {
                    pomodoro: 25,
                    shortBreak: 5,
                    longBreak: 15,
                }
            });
        }
        if (typeof result.darkMode === 'undefined') {
            chrome.storage.sync.set({ darkMode: false });
        }
    });
});
