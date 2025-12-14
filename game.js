const Game = {
    initialTime: 60,
    colors: [
        { name: 'RED', hex: '#ff3333' },
        { name: 'BLUE', hex: '#3366ff' },
        { name: 'GREEN', hex: '#00ff88' },
        { name: 'YELLOW', hex: '#ffd700' },
        { name: 'PURPLE', hex: '#bf00ff' },
        { name: 'ORANGE', hex: '#ff8833' }
    ],

    score: 0,
    time: 60,
    timerInterval: null,
    isPlaying: false,
    currentChallenge: null,

    elements: {
        timer: document.getElementById('timer'),
        score: document.getElementById('score'),
        leftWord: document.getElementById('left-word'),
        rightWord: document.getElementById('right-word'),
        startScreen: document.getElementById('start-screen'),
        gameScreen: document.getElementById('game-screen'),
        leaderboardScreen: document.getElementById('leaderboard-screen'),
        gameOverModal: document.getElementById('game-over-modal'),
        finalScoreDisplay: document.getElementById('final-score-display'),
        playerNameInput: document.getElementById('player-name'),
        leaderboardList: document.getElementById('scores-list'),
        feedbackOverlay: document.getElementById('feedback-overlay')
    },

    init() {
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('leaderboard-btn').addEventListener('click', () => this.showLeaderboard());
        document.getElementById('home-btn').addEventListener('click', () => this.showStartScreen());
        document.getElementById('save-score-btn').addEventListener('click', () => this.saveAndQuit());

        document.getElementById('btn-no').addEventListener('click', () => this.handleInput(false));
        document.getElementById('btn-yes').addEventListener('click', () => this.handleInput(true));

        document.addEventListener('keydown', (e) => {
            if (!this.isPlaying) return;
            if (e.key === 'ArrowLeft') this.handleInput(false);
            if (e.key === 'ArrowRight') this.handleInput(true);
        });
    },

    startGame() {
        this.score = 0;
        this.time = this.initialTime;
        this.isPlaying = true;
        this.updateUI();

        this.switchScreen('game-screen');
        this.elements.gameOverModal.classList.add('hidden');

        this.nextRound();
        this.startTimer();
    },

    startTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            this.time--;
            this.updateUI();

            if (this.time <= 0) {
                this.endGame();
            }
        }, 1000);
    },

    endGame() {
        this.isPlaying = false;
        clearInterval(this.timerInterval);
        this.elements.finalScoreDisplay.textContent = this.score;
        this.elements.gameOverModal.classList.remove('hidden');
        this.elements.playerNameInput.value = '';
        this.elements.playerNameInput.focus();
    },

    saveAndQuit() {
        const name = this.elements.playerNameInput.value.trim() || 'Player';
        Leaderboard.saveScore(name, this.score);
        this.showLeaderboard();
        this.elements.gameOverModal.classList.add('hidden');
    },

    nextRound()
    {
        const shouldMatch = Math.random() > 0.5;

        const leftColorObj = this.getRandomColor();
        const leftText = leftColorObj.name;

        let rightColorObj;

        if (shouldMatch)
        {
            rightColorObj = leftColorObj;
        }
        else
        {
            do {
                rightColorObj = this.getRandomColor();
            } while (rightColorObj.name === leftText);
        }

        const rightTextObj = this.getRandomColor();

        this.currentChallenge = {
            match: shouldMatch,
            leftText: leftText,
            rightText: rightTextObj.name,
            rightColorHex: rightColorObj.hex
        };

        this.renderChallenge();
    },

    getRandomColor() {
        return this.colors[Math.floor(Math.random() * this.colors.length)];
    },

    renderChallenge() {
        const { leftText, rightText, rightColorHex } = this.currentChallenge;

        this.elements.leftWord.textContent = leftText;
        this.elements.leftWord.style.color = '#ffffff';

        this.elements.rightWord.textContent = rightText;
        this.elements.rightWord.style.color = rightColorHex;
    },

    handleInput(isYes) {
        if (!this.isPlaying) return;

        const isCorrect = (isYes === this.currentChallenge.match);

        if (isCorrect)
        {
            this.score += 10;
            this.flash(true);
            this.animateScore();
        }
        else
        {
            this.score = Math.max(0, this.score - 5);
            this.flash(false);
        }

        this.updateUI();
        this.nextRound();
    },

    flash(isCorrect) {
        const overlay = this.elements.feedbackOverlay;
        overlay.className = isCorrect ? 'flash-correct' : 'flash-wrong';
        overlay.style.opacity = '1';
        setTimeout(() => {
            overlay.style.opacity = '0';
            overlay.className = '';
        }, 200);
    },

    animateScore() {
        const scoreEl = this.elements.score;
        scoreEl.classList.remove('score-pop');
        void scoreEl.offsetWidth;
        scoreEl.classList.add('score-pop');
    },

    updateUI() {
        this.elements.timer.textContent = this.time;
        this.elements.score.textContent = this.score;
    },

    switchScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    },

    showLeaderboard() {
        Leaderboard.render(this.elements.leaderboardList);
        this.switchScreen('leaderboard-screen');
    },

    showStartScreen() {
        this.switchScreen('start-screen');
    }
};

Game.init();