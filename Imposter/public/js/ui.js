/**
 * UI Manager - Handles all DOM manipulation and rendering
 */

class UIManager {
    constructor() {
        this.screens = {
            home: document.getElementById('screen-home'),
            lobby: document.getElementById('screen-lobby'),
            role: document.getElementById('screen-role'),
            game: document.getElementById('screen-game'),
            voting: document.getElementById('screen-voting'),
            guess: document.getElementById('screen-guess'),
            gameover: document.getElementById('screen-gameover')
        };

        this.currentScreen = 'home';
    }

    /**
     * Switch to a different screen
     */
    showScreen(screenName) {
        Object.entries(this.screens).forEach(([name, element]) => {
            if (name === screenName) {
                element.classList.add('active');
            } else {
                element.classList.remove('active');
            }
        });
        this.currentScreen = screenName;
    }

    /**
     * Show toast notification
     */
    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    /**
     * Update lobby player list
     */
    updatePlayerList(players) {
        const list = document.getElementById('player-list');
        list.innerHTML = players.map((player, index) => `
      <div class="player-item">
        <div class="player-avatar">${player.name.charAt(0).toUpperCase()}</div>
        <span class="player-name">${this.escapeHtml(player.name)}</span>
        ${player.isHost ? '<span class="player-badge">HOST</span>' : ''}
      </div>
    `).join('');

        document.getElementById('player-count').textContent = `(${players.length}/10)`;
    }

    /**
     * Update lobby UI based on host status
     */
    updateLobbyHost(isHost, playerCount) {
        const settingsCard = document.getElementById('host-settings');
        const startBtn = document.getElementById('btn-start-game');
        const waitingMsg = document.getElementById('waiting-message');

        if (isHost) {
            settingsCard.classList.remove('hidden');
            waitingMsg.classList.add('hidden');

            if (playerCount >= 4) {
                startBtn.classList.remove('hidden');
            } else {
                startBtn.classList.add('hidden');
            }
        } else {
            settingsCard.classList.add('hidden');
            startBtn.classList.add('hidden');
            waitingMsg.classList.remove('hidden');
        }
    }

    /**
     * Update settings display
     */
    updateSettingsDisplay(settings, playerCount) {
        document.getElementById('setting-imposters').textContent = settings.imposterCount;
        document.getElementById('setting-rounds').textContent = settings.maxClueRounds;
        document.getElementById('setting-difficulty').value = settings.wordDifficulty;
        document.getElementById('setting-tiebreak').value = settings.tieBreakRule;
        document.getElementById('setting-early-guess').checked = settings.imposterEarlyGuess;
        document.getElementById('setting-awareness').checked = settings.imposterAwareness;
        document.getElementById('setting-sudden-death').checked = settings.suddenDeathMode;
    }

    /**
     * Display role reveal screen
     */
    showRoleReveal(role, secretWord, fellowImposters) {
        const roleCard = document.getElementById('role-card');
        const roleHidden = document.getElementById('role-hidden');
        const roleRevealed = document.getElementById('role-revealed');
        const roleIcon = document.getElementById('role-icon');
        const roleTitle = document.getElementById('role-title');
        const roleDesc = document.getElementById('role-description');
        const wordContainer = document.getElementById('secret-word-container');
        const wordElement = document.getElementById('secret-word');
        const fellowContainer = document.getElementById('fellow-imposters');
        const readyBtn = document.getElementById('btn-ready');

        // Reset state
        roleHidden.classList.remove('hidden');
        roleRevealed.classList.add('hidden');
        readyBtn.classList.add('hidden');
        wordContainer.classList.add('hidden');
        fellowContainer.classList.add('hidden');

        // Set up tap to reveal
        const revealHandler = () => {
            roleHidden.classList.add('hidden');
            roleRevealed.classList.remove('hidden');
            readyBtn.classList.remove('hidden');

            if (role === 'civilian') {
                roleIcon.textContent = '👤';
                roleTitle.textContent = 'CIVILIAN';
                roleTitle.style.color = 'var(--civilian-color)';
                roleDesc.textContent = 'You know the secret word. Give clues to identify the imposters!';
                wordContainer.classList.remove('hidden');
                wordElement.textContent = secretWord;
            } else {
                roleIcon.textContent = '🕵️';
                roleTitle.textContent = 'IMPOSTER';
                roleTitle.style.color = 'var(--imposter-color)';
                roleDesc.textContent = 'You don\'t know the word. Blend in and guess correctly to win!';

                if (fellowImposters && fellowImposters.length > 0) {
                    fellowContainer.classList.remove('hidden');
                    fellowContainer.innerHTML = `<p>Fellow imposters: ${fellowImposters.map(n => this.escapeHtml(n)).join(', ')}</p>`;
                }
            }

            roleCard.removeEventListener('click', revealHandler);
        };

        roleCard.addEventListener('click', revealHandler);
    }

    /**
     * Update game screen
     */
    updateGameScreen(gameState) {
        // Update round indicator
        document.getElementById('current-round').textContent = gameState.currentRound;
        document.getElementById('max-rounds').textContent = gameState.maxRounds;

        // Update player counts
        document.getElementById('civilian-count').textContent = gameState.aliveCivilianCount;
        document.getElementById('imposter-count').textContent = gameState.aliveImposterCount;

        // Show word reminder for civilians
        const wordReminder = document.getElementById('word-reminder');
        if (gameState.secretWord) {
            wordReminder.classList.remove('hidden');
            document.getElementById('word-reminder-text').textContent = gameState.secretWord;
        } else {
            wordReminder.classList.add('hidden');
        }

        // Update clue history
        this.updateClueHistory(gameState.clueHistory);

        // Update turn indicator
        this.updateTurnIndicator(gameState);
    }

    /**
     * Update clue history display
     */
    updateClueHistory(clueHistory) {
        const container = document.getElementById('clue-history');

        if (clueHistory.length === 0) {
            container.innerHTML = '<p style="color: var(--text-muted); text-align: center;">No clues yet...</p>';
            return;
        }

        container.innerHTML = clueHistory.map(clue => `
      <div class="clue-entry">
        <span class="clue-round">R${clue.round}</span>
        <span class="clue-player">${this.escapeHtml(clue.playerName)}</span>
        <span class="clue-word">${this.escapeHtml(clue.clue)}</span>
      </div>
    `).join('');

        // Scroll to bottom
        container.scrollTop = container.scrollHeight;
    }

    /**
     * Update turn indicator
     */
    updateTurnIndicator(gameState) {
        const indicator = document.getElementById('turn-indicator');
        const turnText = document.getElementById('turn-text');
        const inputContainer = document.getElementById('clue-input-container');

        if (gameState.isMyTurn) {
            indicator.classList.add('my-turn');
            turnText.textContent = '🎯 Your turn! Submit a clue.';
            inputContainer.classList.remove('hidden');
            document.getElementById('clue-input').focus();
        } else {
            indicator.classList.remove('my-turn');
            const currentPlayer = gameState.players.find(p => p.isAlive);
            turnText.textContent = `Waiting for other players...`;
            inputContainer.classList.add('hidden');
        }
    }

    /**
     * Show voting screen
     */
    showVotingScreen(players, myId) {
        const container = document.getElementById('vote-players');
        const alivePlayers = players.filter(p => p.isAlive && p.id !== myId);

        container.innerHTML = alivePlayers.map(player => `
      <button class="vote-player-btn" data-player-id="${player.id}">
        <div class="player-avatar">${player.name.charAt(0).toUpperCase()}</div>
        <span class="player-name">${this.escapeHtml(player.name)}</span>
        <span>🗳️ Vote</span>
      </button>
    `).join('');

        document.getElementById('vote-waiting').classList.add('hidden');
        document.getElementById('btn-skip-vote').classList.remove('hidden');
    }

    /**
     * Show vote waiting state
     */
    showVoteWaiting() {
        document.getElementById('vote-waiting').classList.remove('hidden');
        document.getElementById('btn-skip-vote').classList.add('hidden');
        document.getElementById('vote-players').innerHTML = '';
    }

    /**
     * Show imposter guess screen
     */
    showGuessScreen(isImposter) {
        const inputContainer = document.getElementById('guess-input-container');
        const waitingMsg = document.getElementById('guess-waiting');

        if (isImposter) {
            inputContainer.classList.remove('hidden');
            waitingMsg.classList.add('hidden');
        } else {
            inputContainer.classList.add('hidden');
            waitingMsg.classList.remove('hidden');
        }
    }

    /**
     * Show game over screen
     */
    showGameOver(gameState) {
        const announcement = document.getElementById('winner-announcement');
        const winnerIcon = document.getElementById('winner-icon');
        const winnerText = document.getElementById('winner-text');
        const winReason = document.getElementById('win-reason');
        const revealedWord = document.getElementById('revealed-word');
        const allRoles = document.getElementById('all-roles');

        announcement.className = 'winner-announcement ' + gameState.winner;

        if (gameState.winner === 'civilians') {
            winnerIcon.textContent = '🎉';
            winnerText.textContent = 'Civilians Win!';
        } else {
            winnerIcon.textContent = '🕵️';
            winnerText.textContent = 'Imposters Win!';
        }

        winReason.textContent = gameState.winReason;
        revealedWord.textContent = gameState.secretWord;

        allRoles.innerHTML = gameState.allRoles.map(player => `
      <span class="role-tag ${player.role}">
        ${player.role === 'imposter' ? '🕵️' : '👤'} ${this.escapeHtml(player.name)}
      </span>
    `).join('');
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Clear input field
     */
    clearInput(inputId) {
        document.getElementById(inputId).value = '';
    }

    /**
     * Get input value
     */
    getInputValue(inputId) {
        return document.getElementById(inputId).value.trim();
    }

    /**
     * Set button loading state
     */
    setButtonLoading(buttonId, loading) {
        const btn = document.getElementById(buttonId);
        btn.disabled = loading;
        if (loading) {
            btn.dataset.originalText = btn.innerHTML;
            btn.innerHTML = '<span class="spinner" style="width:20px;height:20px;"></span>';
        } else if (btn.dataset.originalText) {
            btn.innerHTML = btn.dataset.originalText;
        }
    }
}

// Export singleton instance
window.ui = new UIManager();
