// Enhanced features for MoodMatch - COMPLETE DARK MODE & VOICE FIX
// This file extends app_new.js with additional functionality

// ===== STORAGE MANAGER =====
const StorageManager = {
    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error('Storage save error:', e);
        }
    },
    load(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Storage load error:', e);
            return null;
        }
    },
    clear(key) {
        localStorage.removeItem(key);
    }
};

// ===== DATA STRUCTURES =====
let appData = {
    history: StorageManager.load('moodHistory') || [],
    favorites: StorageManager.load('favorites') || { movies: [], songs: [] },
    stats: StorageManager.load('stats') || { totalAnalyses: 0, moodCounts: {} },
    settings: StorageManager.load('settings') || { theme: 'dark', notifications: true }
};

// ===== UTILITY FUNCTIONS =====
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
    <span class="toast-message">${message}</span>
  `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function formatDate(date) {
    return new Date(date).toLocaleString('en-US', {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
}

// ===== ROBUST VOICE INPUT =====
let recognition = null;

function setupVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        console.warn('Voice input not supported');
        return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true; // Changed to true for instant feedback
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        const btn = document.getElementById('voiceInputBtn');
        if (btn) btn.classList.add('recording');
        showToast('Listening... Speak now!', 'info');
    };

    recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
            .map(result => result[0])
            .map(result => result.transcript)
            .join('');

        const textArea = document.getElementById('moodText');
        const charCount = document.getElementById('charCount');

        if (textArea) {
            textArea.value = transcript;
            if (charCount) charCount.textContent = transcript.length;

            // If final result
            if (event.results[0].isFinal) {
                showToast('Voice captured!', 'success');
                const btn = document.getElementById('voiceInputBtn');
                if (btn) btn.classList.remove('recording');
            }
        }
    };

    recognition.onerror = (event) => {
        console.error('Speech error:', event.error);
        const btn = document.getElementById('voiceInputBtn');
        if (btn) btn.classList.remove('recording');

        if (event.error === 'no-speech') {
            showToast('No speech detected. Please speak louder.', 'error');
        } else if (event.error === 'not-allowed') {
            showToast('Microphone access denied. Check settings.', 'error');
        } else {
            showToast('Voice error: ' + event.error, 'error');
        }
    };

    recognition.onend = () => {
        const btn = document.getElementById('voiceInputBtn');
        if (btn) btn.classList.remove('recording');
    };
}

// Initialize Voice
setupVoiceInput();

document.getElementById('voiceInputBtn')?.addEventListener('click', function () {
    if (!recognition) {
        showToast('Voice input not supported in this browser.', 'error');
        return;
    }

    try {
        if (this.classList.contains('recording')) {
            recognition.stop();
        } else {
            recognition.start();
        }
    } catch (error) {
        console.error('Voice start error:', error);
        recognition.stop(); // Reset
        setTimeout(() => recognition.start(), 100);
    }
});

// ===== HISTORY MANAGEMENT =====
function addToHistory(mood, confidence) {
    const entry = {
        mood,
        confidence,
        timestamp: new Date().toISOString(),
        id: Date.now()
    };
    appData.history.unshift(entry);
    if (appData.history.length > 50) appData.history.pop();
    StorageManager.save('moodHistory', appData.history);
    updateStats(mood);
}

function updateStats(mood) {
    appData.stats.totalAnalyses++;
    appData.stats.moodCounts[mood] = (appData.stats.moodCounts[mood] || 0) + 1;
    StorageManager.save('stats', appData.stats);
}

function showHistory() {
    const modal = document.getElementById('historyModal');
    const content = document.getElementById('historyContent');

    if (appData.history.length === 0) {
        content.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📊</div><div class="empty-state-text">No history yet</div></div>';
    } else {
        content.innerHTML = appData.history.map(entry => `
      <div class="history-item">
        <div class="history-emoji">${getMoodEmoji(entry.mood)}</div>
        <div class="history-details">
          <div class="history-mood">${entry.mood}</div>
          <div class="history-time">${formatDate(entry.timestamp)}</div>
          <div class="history-confidence">Confidence: ${(entry.confidence * 100).toFixed(1)}%</div>
        </div>
      </div>
    `).join('');
    }

    modal.classList.remove('hidden');
}

document.getElementById('historyBtn')?.addEventListener('click', showHistory);
document.getElementById('clearHistory')?.addEventListener('click', () => {
    if (confirm('Clear all history?')) {
        appData.history = [];
        StorageManager.clear('moodHistory');
        showHistory();
        showToast('History cleared', 'success');
    }
});

// ===== FAVORITES =====
function updateFavCount() {
    const count = appData.favorites.movies.length + appData.favorites.songs.length;
    const badge = document.getElementById('favCount');
    if (count > 0) {
        badge.textContent = count;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

function showFavorites() {
    const modal = document.getElementById('favoritesModal');
    updateFavoritesContent();
    modal.classList.remove('hidden');
}

function updateFavoritesContent() {
    const moviesContent = document.getElementById('favMoviesContent');
    const songsContent = document.getElementById('favSongsContent');

    if (appData.favorites.movies.length === 0) {
        moviesContent.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🎬</div><div class="empty-state-text">No favorite movies yet</div></div>';
    } else {
        moviesContent.innerHTML = appData.favorites.movies.map(movie => `
      <div class="fav-item">
        <div class="fav-icon">🎬</div>
        <div class="fav-details">
          <div class="fav-title">${movie.Title || movie.title}</div>
          <div class="fav-subtitle">${movie.Year || movie.year || 'N/A'}</div>
        </div>
        <button class="fav-remove" onclick="removeFavorite('${(movie.Title || movie.title).replace(/'/g, "\\'")}', 'movies')">Remove</button>
      </div>
    `).join('');
    }

    if (appData.favorites.songs.length === 0) {
        songsContent.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🎵</div><div class="empty-state-text">No favorite songs yet</div></div>';
    } else {
        songsContent.innerHTML = appData.favorites.songs.map(song => `
      <div class="fav-item">
        <div class="fav-icon">🎵</div>
        <div class="fav-details">
          <div class="fav-title">${song.title}</div>
          <div class="fav-subtitle">${song.artist}</div>
        </div>
        <button class="fav-remove" onclick="removeFavorite('${song.title.replace(/'/g, "\\'")}', 'songs')">Remove</button>
      </div>
    `).join('');
    }
}

window.removeFavorite = function (title, type) {
    appData.favorites[type] = appData.favorites[type].filter(item =>
        (item.Title || item.title) !== title && item.title !== title
    );
    StorageManager.save('favorites', appData.favorites);
    updateFavoritesContent();
    updateFavCount();
    showToast('Removed from favorites', 'info');
};

window.addToFavorites = function (item, type) {
    const favorites = appData.favorites[type];
    const title = item.Title || item.title;
    const exists = favorites.some(f => (f.Title || f.title) === title || f.title === title);

    if (!exists) {
        favorites.push(item);
        StorageManager.save('favorites', appData.favorites);
        updateFavCount();
        showToast('Added to favorites!', 'success');
    } else {
        showToast('Already in favorites', 'info');
    }
};

document.getElementById('favoritesBtn')?.addEventListener('click', showFavorites);

document.querySelectorAll('.fav-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.fav-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        document.querySelectorAll('.fav-content').forEach(c => c.classList.add('hidden'));
        if (btn.dataset.tab === 'fav-movies') {
            document.getElementById('favMoviesContent').classList.remove('hidden');
        } else {
            document.getElementById('favSongsContent').classList.remove('hidden');
        }
    });
});

// ===== STATISTICS =====
function showStats() {
    const modal = document.getElementById('statsModal');
    const content = document.getElementById('statsContent');

    const totalMovies = appData.favorites.movies.length;
    const totalSongs = appData.favorites.songs.length;
    const moodCounts = appData.stats.moodCounts;
    const mostCommonMood = Object.keys(moodCounts).length > 0
        ? Object.keys(moodCounts).reduce((a, b) => moodCounts[a] > moodCounts[b] ? a : b)
        : 'none';

    const total = Object.values(moodCounts).reduce((a, b) => a + b, 0) || 1;

    content.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-card-icon">🎯</div>
        <div class="stat-card-value">${appData.stats.totalAnalyses}</div>
        <div class="stat-card-label">Total Analyses</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-icon">🎬</div>
        <div class="stat-card-value">${totalMovies}</div>
        <div class="stat-card-label">Favorite Movies</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-icon">🎵</div>
        <div class="stat-card-value">${totalSongs}</div>
        <div class="stat-card-label">Favorite Songs</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-icon">${getMoodEmoji(mostCommonMood)}</div>
        <div class="stat-card-value">${mostCommonMood}</div>
        <div class="stat-card-label">Most Common Mood</div>
      </div>
    </div>
    <div class="mood-distribution">
      <h4>Mood Distribution</h4>
      ${Object.keys(moodCounts).map(mood => {
        const percentage = (moodCounts[mood] / total * 100).toFixed(1);
        return `
          <div class="mood-bar">
            <div class="mood-bar-label">
              <span class="mood-bar-name">${mood}</span>
              <span class="mood-bar-percentage">${percentage}%</span>
            </div>
            <div class="mood-bar-track">
              <div class="mood-bar-fill" style="width: ${percentage}%"></div>
            </div>
          </div>
        `;
    }).join('')}
    </div>
  `;

    modal.classList.remove('hidden');
}

document.getElementById('statsBtn')?.addEventListener('click', showStats);

// ===== SHARE =====
document.getElementById('shareBtn')?.addEventListener('click', () => {
    const moodName = document.getElementById('moodName')?.textContent || 'unknown';
    const text = `I'm feeling ${moodName}! Check out MoodMatch for AI-powered mood detection.`;

    if (navigator.share) {
        navigator.share({ title: 'MoodMatch', text });
    } else {
        navigator.clipboard.writeText(text);
        showToast('Copied to clipboard!', 'success');
    }
});

// ===== EXPORT/IMPORT =====
document.getElementById('exportData')?.addEventListener('click', () => {
    const data = JSON.stringify(appData, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moodmatch-${Date.now()}.json`;
    a.click();
    showToast('Data exported!', 'success');
});

document.getElementById('importData')?.addEventListener('click', () => {
    document.getElementById('importFile').click();
});

document.getElementById('importFile')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                appData = data;
                Object.keys(data).forEach(key => StorageManager.save(key, data[key]));
                showToast('Data imported!', 'success');
                updateFavCount();
            } catch {
                showToast('Invalid file', 'error');
            }
        };
        reader.readAsText(file);
    }
});

// ===== FILTERS =====
document.getElementById('toggleFilters')?.addEventListener('click', () => {
    document.getElementById('filtersPanel').classList.toggle('hidden');
});

// ===== SETTINGS =====
document.getElementById('settingsBtn')?.addEventListener('click', () => {
    document.getElementById('settingsModal').classList.remove('hidden');
    document.getElementById('themeSelect').value = appData.settings.theme;
    document.getElementById('notificationsToggle').checked = appData.settings.notifications;
});

document.getElementById('themeSelect')?.addEventListener('change', (e) => {
    appData.settings.theme = e.target.value;
    StorageManager.save('settings', appData.settings);
    // applyTheme is handled by CSS overrides now, but we keep the logic
});

// ===== MODAL HANDLERS =====
['historyModal', 'favoritesModal', 'statsModal', 'settingsModal'].forEach(id => {
    const modal = document.getElementById(id);
    if (modal) {
        modal.querySelector('.modal-close')?.addEventListener('click', () => modal.classList.add('hidden'));
        modal.onclick = (e) => { if (e.target === modal) modal.classList.add('hidden'); };
        const okBtn = modal.querySelector('[id$="ModalOk"]');
        okBtn?.addEventListener('click', () => modal.classList.add('hidden'));
    }
});

// ===== HELPER =====
function getMoodEmoji(mood) {
    const emojis = { happy: '😊', sad: '😢', relaxed: '😌', excited: '🤩', angry: '😠' };
    return emojis[mood] || '🎭';
}

// ===== INIT =====
updateFavCount();

// Hook into existing displayResults to save history
if (typeof window.originalDisplayResults === 'undefined' && typeof displayResults !== 'undefined') {
    window.originalDisplayResults = displayResults;
    window.displayResults = function (mood) {
        addToHistory(mood, 0.85);
        window.originalDisplayResults(mood);
    };
}

console.log('✨ Enhanced features loaded!');
