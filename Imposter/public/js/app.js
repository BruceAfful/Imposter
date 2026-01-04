/**
 * Imposter Word Game - UI Demo Application
 * This is a UI-only version without backend connectivity
 */

class App {
    constructor() {
        this.ui = window.ui;
        this.currentRoom = null;
        this.playerName = '';
        this.isHost = false;
        this.settings = {
            imposterCount: 1,
            wordDifficulty: 'medium',
            maxClueRounds: 5,
            tieBreakRule: 'none',
            imposterEarlyGuess: true,
            imposterAwareness: false,
            suddenDeathMode: true
        };
    }

    /**
     * Initialize the application
     */
    init() {
        this.setupEventListeners();
        console.log('App initialized successfully (UI Demo Mode)');
    }

    /**
     * Set up all event listeners
     */
    setupEventListeners() {
        // Home screen
        document.getElementById('btn-create-room').addEventListener('click', () => this.createRoom());
        document.getElementById('btn-join-room').addEventListener('click', () => this.joinRoom());

        // Enter key handlers
        document.getElementById('player-name').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.createRoom();
        });
        document.getElementById('room-code-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinRoom();
        });

        // Lobby screen
        document.getElementById('btn-leave-room').addEventListener('click', () => this.leaveRoom());
        document.getElementById('btn-copy-code').addEventListener('click', () => this.copyRoomCode());
        document.getElementById('btn-start-game').addEventListener('click', () => this.startGame());

        // Settings controls
        document.querySelectorAll('.btn-adjust').forEach(btn => {
            btn.addEventListener('click', (e) => this.adjustSetting(e.target));
        });
        document.getElementById('setting-difficulty').addEventListener('change', (e) => {
            this.settings.wordDifficulty = e.target.value;
        });
        document.getElementById('setting-tiebreak').addEventListener('change', (e) => {
            this.settings.tieBreakRule = e.target.value;
        });
        document.getElementById('setting-early-guess').addEventListener('change', (e) => {
            this.settings.imposterEarlyGuess = e.target.checked;
        });
        document.getElementById('setting-awareness').addEventListener('change', (e) => {
            this.settings.imposterAwareness = e.target.checked;
        });
        document.getElementById('setting-sudden-death').addEventListener('change', (e) => {
            this.settings.suddenDeathMode = e.target.checked;
        });

        // Role reveal screen
        document.getElementById('role-card').addEventListener('click', () => this.revealRole());
        document.getElementById('btn-ready').addEventListener('click', () => this.readyForClues());

        // Game screen
        document.getElementById('btn-submit-clue').addEventListener('click', () => this.submitClue());
        document.getElementById('clue-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.submitClue();
        });

        // Voting screen
        document.getElementById('vote-players').addEventListener('click', (e) => {
            const btn = e.target.closest('.vote-player-btn');
            if (btn) this.submitVote(btn.dataset.playerId);
        });
        document.getElementById('btn-skip-vote').addEventListener('click', () => this.submitVote('skip'));

        // Guess screen
        document.getElementById('btn-submit-guess').addEventListener('click', () => this.submitGuess());
        document.getElementById('guess-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.submitGuess();
        });
        document.getElementById('btn-skip-guess').addEventListener('click', () => this.skipGuess());

        // Game over screen
        document.getElementById('btn-play-again').addEventListener('click', () => this.playAgain());
    }

    /**
     * Generate a random 4-letter room code
     */
    generateRoomCode() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        let code = '';
        for (let i = 0; i < 4; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }

    /**
     * Create a new room (UI Demo)
     */
    createRoom() {
        const name = this.ui.getInputValue('player-name');
        if (!name) {
            this.ui.showToast('Please enter your name', 'error');
            return;
        }

        if (name.length < 2 || name.length > 15) {
            this.ui.showToast('Name must be 2-15 characters', 'error');
            return;
        }

        this.playerName = name;
        this.isHost = true;

        const roomCode = this.generateRoomCode();

        // Create demo room
        this.currentRoom = {
            code: roomCode,
            players: [{ id: 'me', name: this.playerName, isHost: true }],
            settings: { ...this.settings }
        };

        document.getElementById('display-room-code').textContent = roomCode;
        this.ui.updatePlayerList(this.currentRoom.players);
        this.ui.updateLobbyHost(true, 1);
        this.ui.updateSettingsDisplay(this.settings, 1);
        this.ui.showScreen('lobby');
        this.ui.showToast(`Room ${roomCode} created! (Demo Mode)`, 'success');
    }

    /**
     * Join an existing room (UI Demo)
     */
    joinRoom() {
        const name = this.ui.getInputValue('player-name');
        const roomCode = this.ui.getInputValue('room-code-input');

        if (!name) {
            this.ui.showToast('Please enter your name', 'error');
            return;
        }

        if (!roomCode || roomCode.length !== 4) {
            this.ui.showToast('Please enter a valid 4-letter room code', 'error');
            return;
        }

        this.playerName = name;
        this.isHost = false;

        // Create demo room with fake players
        this.currentRoom = {
            code: roomCode.toUpperCase(),
            players: [
                { id: 'host', name: 'Host Player', isHost: true },
                { id: 'me', name: this.playerName, isHost: false }
            ],
            settings: { ...this.settings }
        };

        document.getElementById('display-room-code').textContent = roomCode.toUpperCase();
        this.ui.updatePlayerList(this.currentRoom.players);
        this.ui.updateLobbyHost(false, 2);
        this.ui.showScreen('lobby');
        this.ui.showToast('Joined room! (Demo Mode)', 'success');
    }

    /**
     * Leave current room
     */
    leaveRoom() {
        this.currentRoom = null;
        this.ui.showScreen('home');
    }

    /**
     * Copy room code to clipboard
     */
    async copyRoomCode() {
        if (!this.currentRoom) return;

        try {
            await navigator.clipboard.writeText(this.currentRoom.code);
            this.ui.showToast('Room code copied!', 'success');
        } catch (error) {
            this.ui.showToast(`Room code: ${this.currentRoom.code}`, 'info');
        }
    }

    /**
     * Adjust a numeric setting
     */
    adjustSetting(button) {
        const setting = button.dataset.setting;
        const action = button.dataset.action;
        const current = this.settings[setting];

        let newValue;
        if (setting === 'imposterCount') {
            const maxImposters = this.getMaxImposters(this.currentRoom?.players?.length || 4);
            newValue = action === 'increase' ?
                Math.min(current + 1, maxImposters) :
                Math.max(current - 1, 1);
        } else if (setting === 'maxClueRounds') {
            newValue = action === 'increase' ?
                Math.min(current + 1, 10) :
                Math.max(current - 1, 3);
        }

        if (newValue !== current) {
            this.settings[setting] = newValue;
            this.ui.updateSettingsDisplay(this.settings, this.currentRoom?.players?.length || 4);
        }
    }

    /**
     * Get max imposters based on player count
     */
    getMaxImposters(playerCount) {
        if (playerCount <= 4) return 1;
        if (playerCount <= 7) return 2;
        return 3;
    }

    /**
     * Start the game (Demo Mode)
     */
    startGame() {
        this.ui.setButtonLoading('btn-start-game', true);

        setTimeout(() => {
            this.ui.setButtonLoading('btn-start-game', false);
            this.ui.showScreen('role');
            this.ui.showToast('Game started! (Demo Mode)', 'success');
        }, 500);
    }

    /**
     * Reveal role when card is clicked
     */
    revealRole() {
        const roleHidden = document.getElementById('role-hidden');
        const roleRevealed = document.getElementById('role-revealed');
        const btnReady = document.getElementById('btn-ready');

        if (roleHidden.classList.contains('hidden')) return;

        // Randomly assign role for demo
        const isImposter = Math.random() < 0.3;

        roleHidden.classList.add('hidden');
        roleRevealed.classList.remove('hidden');
        btnReady.classList.remove('hidden');

        if (isImposter) {
            document.getElementById('role-icon').textContent = '🕵️';
            document.getElementById('role-title').textContent = 'IMPOSTER';
            document.getElementById('role-description').textContent = 'You don\'t know the secret word. Blend in with civilians!';
            document.getElementById('secret-word-container').classList.add('hidden');
        } else {
            document.getElementById('role-icon').textContent = '👤';
            document.getElementById('role-title').textContent = 'CIVILIAN';
            document.getElementById('role-description').textContent = 'You know the secret word. Find the imposters!';
            document.getElementById('secret-word-container').classList.remove('hidden');
            document.getElementById('secret-word').textContent = 'BEACH';
        }
    }

    /**
     * Signal ready after viewing role
     */
    readyForClues() {
        this.ui.showScreen('game');
        this.ui.showToast('Ready! Waiting for other players...', 'info');

        // Demo: Show game screen with sample data
        document.getElementById('current-round').textContent = '1';
        document.getElementById('max-rounds').textContent = this.settings.maxClueRounds;
        document.getElementById('civilian-count').textContent = '3';
        document.getElementById('imposter-count').textContent = '1';
        document.getElementById('word-reminder').classList.remove('hidden');
        document.getElementById('word-reminder-text').textContent = 'BEACH';
        document.getElementById('turn-text').textContent = 'Your turn! Give a one-word clue.';
        document.getElementById('clue-input-container').classList.remove('hidden');
    }

    /**
     * Submit a clue (Demo Mode)
     */
    submitClue() {
        const clue = this.ui.getInputValue('clue-input');
        if (!clue) {
            this.ui.showToast('Please enter a clue', 'error');
            return;
        }

        // Add clue to history
        const clueHistory = document.getElementById('clue-history');
        const clueItem = document.createElement('div');
        clueItem.className = 'clue-item';
        clueItem.innerHTML = `<span class="clue-player">${this.playerName}</span><span class="clue-text">${clue}</span>`;
        clueHistory.appendChild(clueItem);

        this.ui.clearInput('clue-input');
        document.getElementById('turn-text').textContent = 'Waiting for other players...';
        document.getElementById('clue-input-container').classList.add('hidden');

        this.ui.showToast('Clue submitted!', 'success');

        // Demo: After a delay, show voting screen
        setTimeout(() => {
            this.showVotingDemo();
        }, 2000);
    }

    /**
     * Show voting screen for demo
     */
    showVotingDemo() {
        this.ui.showScreen('voting');

        const demoPlayers = [
            { id: '1', name: 'Alice', isEliminated: false },
            { id: '2', name: 'Bob', isEliminated: false },
            { id: '3', name: 'Charlie', isEliminated: false },
            { id: 'me', name: this.playerName, isEliminated: false }
        ];

        this.ui.showVotingScreen(demoPlayers, 'me');
    }

    /**
     * Submit a vote (Demo Mode)
     */
    submitVote(vote) {
        this.ui.showVoteWaiting();
        this.ui.showToast('Vote submitted!', 'success');

        // Demo: Show game over after voting
        setTimeout(() => {
            this.showGameOverDemo();
        }, 2000);
    }

    /**
     * Show game over screen for demo
     */
    showGameOverDemo() {
        this.ui.showScreen('gameover');

        document.getElementById('winner-icon').textContent = '🏆';
        document.getElementById('winner-text').textContent = 'Civilians Win!';
        document.getElementById('win-reason').textContent = 'All imposters were eliminated!';
        document.getElementById('revealed-word').textContent = 'BEACH';

        document.getElementById('all-roles').innerHTML = `
            <div class="role-reveal-item civilian">
                <span class="player-name">Alice</span>
                <span class="role-badge">👤 Civilian</span>
            </div>
            <div class="role-reveal-item imposter">
                <span class="player-name">Bob</span>
                <span class="role-badge">🕵️ Imposter</span>
            </div>
            <div class="role-reveal-item civilian">
                <span class="player-name">Charlie</span>
                <span class="role-badge">👤 Civilian</span>
            </div>
            <div class="role-reveal-item civilian">
                <span class="player-name">${this.playerName}</span>
                <span class="role-badge">👤 Civilian</span>
            </div>
        `;
    }

    /**
     * Submit imposter guess (Demo Mode)
     */
    submitGuess() {
        const guess = this.ui.getInputValue('guess-input');
        if (!guess) {
            this.ui.showToast('Please enter your guess', 'error');
            return;
        }

        this.ui.showToast('Guess submitted!', 'success');

        setTimeout(() => {
            this.showGameOverDemo();
        }, 1000);
    }

    /**
     * Skip imposter guess (Demo Mode)
     */
    skipGuess() {
        this.ui.showToast('Skipped guess', 'info');

        setTimeout(() => {
            this.showGameOverDemo();
        }, 1000);
    }

    /**
     * Return to lobby for another game
     */
    playAgain() {
        // Reset role reveal
        document.getElementById('role-hidden').classList.remove('hidden');
        document.getElementById('role-revealed').classList.add('hidden');
        document.getElementById('btn-ready').classList.add('hidden');
        document.getElementById('clue-history').innerHTML = '';

        this.ui.showScreen('lobby');
        this.ui.showToast('Ready for another round!', 'success');
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
    window.app.init();
});
