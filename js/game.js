class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Игровые переменные
        this.gameState = 'menu';
        this.currentLevel = 1;
        this.score = 0;
        this.totalScore = 0;
        this.health = 3;
        this.maxHealth = 3;
        
        // Игровые объекты
        this.player = null;
        this.enemies = [];
        this.platforms = [];
        this.stones = [];
        
        // Управление
        this.keys = {};
        this.jumpPressed = false; // ДОБАВЬТЕ ЭТУ СТРОЧКУ
        
        // Игровой цикл
        this.lastTime = 0;
        this.deltaTime = 0;
        this.gameLoopId = null;
        
        // Инициализация
        this.init();
        this.setupEventListeners();
        this.showStartModal();
    }
    
    init() {
        console.log('Инициализация игры...');
        
        // Создание игрока (векторный)
        this.player = new Player(
            this.canvas.width / 2 - 32,
            this.canvas.height - 200,
            64, 64
        );
        
        // Загрузка уровня
        this.loadLevel(this.currentLevel);
        
        // Обновление UI
        this.updateUI();
        
        console.log('✓ Игра инициализирована!');
    }
    
    loadLevel(level) {
        // Очистка предыдущих объектов
        this.enemies = [];
        this.platforms = [];
        this.stones = [];
        
        // Загрузка конфигурации уровня
        const levelConfig = Levels[level - 1];
        if (!levelConfig) return;
        
        // Создание платформ
        levelConfig.platforms.forEach(platform => {
            this.platforms.push(new Platform(
                platform.x,
                platform.y,
                platform.width,
                platform.height
            ));
        });
        
        // Создание камней
        levelConfig.stones.forEach(stone => {
            this.stones.push(new Stone(
                stone.x,
                stone.y,
                32,
                32
            ));
        });
        
        // Создание врагов
        levelConfig.enemies.forEach(enemy => {
            this.enemies.push(new Enemy(
                enemy.x,
                enemy.y,
                56,
                56,
                enemy.patrolRange || 100
            ));
        });
        
        // Установка начальной позиции игрока
        this.player.x = levelConfig.playerStart.x;
        this.player.y = levelConfig.playerStart.y;
        this.player.velocityX = 0;
        this.player.velocityY = 0;
        
        // Сброс счета уровня
        this.score = 0;
        
        // Обновление UI
        this.updateUI();
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('total-stones').textContent = this.stones.length;
        document.getElementById('level').textContent = this.currentLevel;
        document.getElementById('health').textContent = this.health;
        
        // Обновление активной кнопки уровня
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.classList.remove('active');
            if (parseInt(btn.dataset.level) === this.currentLevel) {
                btn.classList.add('active');
            }
        });
    }
    
    setupEventListeners() {
        // Управление клавиатурой
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            
            // Быстрые клавиши
            if (e.key === 'p' || e.key === 'P') this.togglePause();
            if (e.key === 'r' || e.key === 'R') this.restartLevel();
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
        
        // Кнопки управления
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartLevel());
        document.getElementById('fullscreenBtn').addEventListener('click', () => this.toggleFullscreen());
        document.getElementById('startGameBtn').addEventListener('click', () => {
            this.hideModal('startModal');
            this.startGame();
        });
        document.getElementById('nextLevelBtn').addEventListener('click', () => this.nextLevel());
        document.getElementById('restartGameBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('completeRestartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('menuBtn').addEventListener('click', () => this.showStartModal());
        
        // Выбор уровня
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const level = parseInt(btn.dataset.level);
                this.selectLevel(level);
            });
        });
    }
    
    startGame() {
        if (this.gameState === 'menu' || this.gameState === 'paused') {
            this.gameState = 'playing';
            this.startGameLoop();
        }
    }
    
    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            cancelAnimationFrame(this.gameLoopId);
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.startGameLoop();
        }
    }
    
    restartLevel() {
        this.loadLevel(this.currentLevel);
        if (this.gameState !== 'playing') {
            this.gameState = 'playing';
            this.startGameLoop();
        }
    }
    
    restartGame() {
        this.currentLevel = 1;
        this.totalScore = 0;
        this.health = this.maxHealth;
        this.loadLevel(this.currentLevel);
        this.hideAllModals();
        this.gameState = 'playing';
        this.startGameLoop();
    }
    
    nextLevel() {
        if (this.currentLevel < 5) {
            this.currentLevel++;
            this.totalScore += this.score;
            this.loadLevel(this.currentLevel);
            this.hideModal('levelCompleteModal');
            this.gameState = 'playing';
            this.startGameLoop();
        } else {
            this.completeGame();
        }
    }
    
    selectLevel(level) {
        if (level >= 1 && level <= 5) {
            this.currentLevel = level;
            this.loadLevel(this.currentLevel);
            if (this.gameState !== 'playing') {
                this.gameState = 'playing';
                this.startGameLoop();
            }
        }
    }
    
    completeLevel() {
        this.gameState = 'levelComplete';
        cancelAnimationFrame(this.gameLoopId);
        
        document.getElementById('completedLevel').textContent = this.currentLevel;
        this.showModal('levelCompleteModal');
    }
    
    completeGame() {
        this.gameState = 'gameComplete';
        cancelAnimationFrame(this.gameLoopId);
        
        document.getElementById('finalScore').textContent = this.totalScore + this.score;
        this.showModal('gameCompleteModal');
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        cancelAnimationFrame(this.gameLoopId);
        this.showModal('gameOverModal');
    }
    
    startGameLoop() {
        this.lastTime = performance.now();
        const gameLoop = (currentTime) => {
            this.deltaTime = (currentTime - this.lastTime) / 1000;
            this.lastTime = currentTime;
            
            if (this.gameState === 'playing') {
                this.update();
                this.render();
                this.gameLoopId = requestAnimationFrame(gameLoop);
            }
        };
        this.gameLoopId = requestAnimationFrame(gameLoop);
    }
    
    update() {
        // Обработка ввода
        this.handleInput();
        
        // Обновление игрока
        this.player.update(this.deltaTime, this.platforms, this.canvas.height);
        
        // Обновление врагов
        this.enemies.forEach(enemy => {
            enemy.update(this.deltaTime);
            
            // Проверка столкновения с игроком
            if (this.checkCollision(this.player, enemy)) {
                this.takeDamage();
            }
        });
        
        // Проверка сбора камней
        for (let i = this.stones.length - 1; i >= 0; i--) {
            const stone = this.stones[i];
            if (this.checkCollision(this.player, stone)) {
                this.score++;
                this.stones.splice(i, 1);
                this.updateUI();
            }
        }
        
        // Проверка завершения уровня
        if (this.stones.length === 0) {
            this.completeLevel();
        }
        
        // Проверка падения игрока
        if (this.player.y > this.canvas.height + 100) {
            this.takeDamage();
            this.player.y = 100;
            this.player.x = 100;
            this.player.velocityY = 0;
            this.player.velocityX = 0;
        }
    }
    
        handleInput() {
        this.player.isMoving = false;
        
        if (this.keys['arrowleft'] || this.keys['a']) {
            this.player.moveLeft();
        }
        if (this.keys['arrowright'] || this.keys['d']) {
            this.player.moveRight();
        }
        
        // ОБРАБОТКА ПРЫЖКА - проверяем нажатие клавиши
        if (this.keys[' '] || this.keys['arrowup'] || this.keys['w']) {
            // Проверяем, что клавиша только что нажата (чтобы избежать автоповтора)
            if (!this.jumpPressed) {
                this.player.jump();
                this.jumpPressed = true;
            }
        } else {
            this.jumpPressed = false;
        }
    }
    
    checkCollision(obj1, obj2) {
        const bounds1 = obj1.getBounds();
        const bounds2 = obj2.getBounds();
        
        return bounds1.x < bounds2.x + bounds2.width &&
               bounds1.x + bounds1.width > bounds2.x &&
               bounds1.y < bounds2.y + bounds2.height &&
               bounds1.y + bounds1.height > bounds2.y;
    }
    
    takeDamage() {
        this.health--;
        this.updateUI();
        
        if (this.health <= 0) {
            this.gameOver();
        }
        
        // Мигание игрока при получении урона
        this.player.takeDamage();
    }
    
    render() {
        // Очистка холста
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Отрисовка фона
        this.drawBackground();
        
        // Отрисовка платформ
        this.platforms.forEach(platform => platform.draw(this.ctx));
        
        // Отрисовка камней
        this.stones.forEach(stone => {
            stone.update(this.deltaTime);
            stone.draw(this.ctx);
        });
        
        // Отрисовка врагов
        this.enemies.forEach(enemy => enemy.draw(this.ctx));
        
        // Отрисовка игрока
        this.player.draw(this.ctx);
        
        // Отрисовка UI поверх игры
        this.drawGameUI();
    }
    
    drawBackground() {
        // Градиентный фон
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#0a192f');
        gradient.addColorStop(0.5, '#112240');
        gradient.addColorStop(1, '#0a192f');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Звезды
        this.ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height * 0.8;
            const radius = Math.random() * 1.5 + 0.5;
            const opacity = Math.random() * 0.8 + 0.2;
            this.ctx.globalAlpha = opacity;
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1.0;
        
        // Луна
        this.ctx.fillStyle = '#f5f5f5';
        this.ctx.beginPath();
        this.ctx.arc(this.canvas.width - 100, 80, 40, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Кратеры на луне
        this.ctx.fillStyle = '#dcdcdc';
        this.ctx.beginPath();
        this.ctx.arc(this.canvas.width - 120, 70, 8, 0, Math.PI * 2);
        this.ctx.arc(this.canvas.width - 90, 100, 12, 0, Math.PI * 2);
        this.ctx.arc(this.canvas.width - 70, 60, 6, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawGameUI() {
        // Отображение счета во время игры
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(10, 10, 220, 90);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 18px Arial';
        this.ctx.fillText(`Уровень: ${this.currentLevel}/5`, 20, 35);
        this.ctx.fillText(`Камни: ${this.score}/${this.stones.length}`, 20, 60);
        this.ctx.fillText(`Жизни: ${this.health}`, 20, 85);
        
        // Сообщение о паузе
        if (this.gameState === 'paused') {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 48px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('ПАУЗА', this.canvas.width / 2, this.canvas.height / 2 - 30);
            this.ctx.font = '24px Arial';
            this.ctx.fillText('Нажмите P для продолжения', this.canvas.width / 2, this.canvas.height / 2 + 30);
            this.ctx.textAlign = 'left';
        }
    }
    
    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }
    
    hideModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }
    
    hideAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }
    
    showStartModal() {
        this.gameState = 'menu';
        this.showModal('startModal');
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log(`Ошибка: ${err.message}`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }
}

// Инициализация игры
window.addEventListener('DOMContentLoaded', () => {
    console.log('Запускаю платформер...');
    const game = new Game();
    window.game = game;
});