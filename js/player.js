class Player {
       constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        
        // УЛУЧШЕННАЯ ФИЗИКА ПРЫЖКА
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 400;
        this.jumpForce = -800;  // УВЕЛИЧЕНО для более высоких прыжков
        this.gravity = 1700;    // Оптимальная гравитация
        this.isOnGround = false;
        
        // Анимация
        this.isMoving = false;
        this.facingRight = true;
        this.animationTimer = 0;
        this.damageTimer = 0;
        this.isDamaged = false;
        
        // Прыжок
        this.jumpBuffer = 0;    // Буфер для прыжка
        this.coyoteTime = 0;    // "Койот-тайм" для прыжка после края
        
        // Состояния анимации
        this.legPosition = 0;
        this.armPosition = 0;
        this.headBob = 0;
    }
    
    update(deltaTime, platforms, groundLevel) {
        // Обновляем таймеры
        if (this.jumpBuffer > 0) this.jumpBuffer -= deltaTime;
        if (this.coyoteTime > 0) this.coyoteTime -= deltaTime;
        
        // Применение гравитации
        this.velocityY += this.gravity * deltaTime;
        
        // Обновление позиции
        this.x += this.velocityX * deltaTime;
        this.y += this.velocityY * deltaTime;
        
        // Ограничение скорости
        this.velocityX *= 0.9;
        
        // Проверяем, на земле ли мы
        let wasOnGround = this.isOnGround;
        this.isOnGround = false;
        
        // Проверка коллизий с платформами
        for (const platform of platforms) {
            if (this.checkPlatformCollision(platform)) {
                // Если падаем на платформу сверху
                if (this.velocityY > 0 && this.y + this.height <= platform.y + 20) {
                    this.y = platform.y - this.height;
                    this.velocityY = 0;
                    this.isOnGround = true;
                    this.coyoteTime = 0.1; // Койот-тайм при приземлении
                }
                // Если ударяемся снизу
                else if (this.velocityY < 0) {
                    this.y = platform.y + platform.height;
                    this.velocityY = 0;
                }
                // Боковые коллизии
                else if (this.velocityX > 0) {
                    this.x = platform.x - this.width;
                    this.velocityX = 0;
                }
                else if (this.velocityX < 0) {
                    this.x = platform.x + platform.width;
                    this.velocityX = 0;
                }
            }
        }
        
        // Проверка касания "земли"
        if (this.y + this.height >= groundLevel - 50) {
            this.y = groundLevel - 50 - this.height;
            this.velocityY = 0;
            this.isOnGround = true;
            this.coyoteTime = 0.1;
        }
        
        // Если только что сошли с платформы, даем койот-тайм
        if (wasOnGround && !this.isOnGround) {
            this.coyoteTime = 0.1;
        }
        
        // Обработка буферизованного прыжка
        if (this.jumpBuffer > 0 && (this.isOnGround || this.coyoteTime > 0)) {
            this.velocityY = this.jumpForce;
            this.isOnGround = false;
            this.coyoteTime = 0;
            this.jumpBuffer = 0;
        }
        
        // Ограничение в пределах холста
        this.x = Math.max(0, Math.min(this.x, 1200 - this.width));
        
        // Обновление таймера урона
        if (this.isDamaged) {
            this.damageTimer -= deltaTime;
            if (this.damageTimer <= 0) {
                this.isDamaged = false;
            }
        }
        
        // Обновление анимации
        this.animationTimer += deltaTime * 10;
        if (this.isMoving && this.isOnGround) {
            this.legPosition = Math.sin(this.animationTimer) * 0.3;
            this.armPosition = Math.sin(this.animationTimer + Math.PI) * 0.3;
            this.headBob = Math.sin(this.animationTimer * 2) * 2;
        } else {
            this.legPosition *= 0.9;
            this.armPosition *= 0.9;
            this.headBob *= 0.9;
        }
        
        // Анимация в воздухе
        if (!this.isOnGround) {
            this.legPosition = Math.sin(this.animationTimer * 2) * 0.5;
            this.armPosition = Math.sin(this.animationTimer * 2) * 0.5;
        }
    }
    
    checkPlatformCollision(platform) {
        return this.x < platform.x + platform.width &&
               this.x + this.width > platform.x &&
               this.y < platform.y + platform.height &&
               this.y + this.height > platform.y;
    }
    
    moveLeft() {
        this.velocityX = -this.speed;
        this.isMoving = true;
        this.facingRight = false;
    }
    
    moveRight() {
        this.velocityX = this.speed;
        this.isMoving = true;
        this.facingRight = true;
    }
    
    jump() {
        // Буферизуем прыжок
        this.jumpBuffer = 0.1; // 100ms buffer
    }
    
    takeDamage() {
        this.isDamaged = true;
        this.damageTimer = 1.5;
    }
    
    draw(ctx) {
        ctx.save();
        
        // Позиция для рисования
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // Мигание при уроне
        if (this.isDamaged && Math.floor(this.damageTimer * 10) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(centerX, this.y + this.height + 5, 
                   this.width / 3, this.height / 10, 
                   0, 0, Math.PI * 2);
        ctx.fill();
        
        // Перемещаем контекст для анимации
        ctx.translate(centerX, centerY);
        
        // Отражение если смотрит влево
        if (!this.facingRight) {
            ctx.scale(-1, 1);
        }
        
        // Тело (темно-зеленый плащ ассасина)
        ctx.fillStyle = this.isDamaged ? '#8B0000' : '#006400';
        ctx.fillRect(-this.width/4, -this.height/3, this.width/2, this.height*0.7);
        
        // Голова
        ctx.fillStyle = this.isDamaged ? '#CD5C5C' : '#8B7355';
        ctx.beginPath();
        ctx.ellipse(0, -this.height/3 + this.headBob, 
                   this.width/6, this.width/6, 
                   0, 0, Math.PI * 2);
        ctx.fill();
        
        // Маска ассасина (белая)
        ctx.fillStyle = '#D3D3D3';
        ctx.beginPath();
        ctx.ellipse(0, -this.height/3 + 5 + this.headBob, 
                   this.width/8, this.width/10, 
                   0, 0, Math.PI * 2);
        ctx.fill();
        
        // Прорези для глаз
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(-this.width/12, -this.height/3 + this.headBob, 
                   3, 4, 0, 0, Math.PI * 2);
        ctx.ellipse(this.width/12, -this.height/3 + this.headBob, 
                   3, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Левая рука (с мечом/кинжалом)
        ctx.save();
        ctx.translate(-this.width/4 + 5, -this.height/6);
        ctx.rotate(this.armPosition);
        
        // Рука
        ctx.fillStyle = this.isDamaged ? '#CD5C5C' : '#8B7355';
        ctx.fillRect(0, -3, 15, 6);
        
        // Кинжал
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(15, -2, 25, 4);
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.moveTo(40, 0);
        ctx.lineTo(45, -3);
        ctx.lineTo(45, 3);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
        
        // Правая рука
        ctx.save();
        ctx.translate(this.width/4 - 5, -this.height/6);
        ctx.rotate(-this.armPosition);
        
        // Рука
        ctx.fillStyle = this.isDamaged ? '#CD5C5C' : '#8B7355';
        ctx.fillRect(-15, -3, 15, 6);
        
        ctx.restore();
        
        // Левая нога
        ctx.save();
        ctx.translate(-this.width/6, this.height/3 - 10);
        ctx.rotate(this.legPosition);
        
        ctx.fillStyle = this.isDamaged ? '#8B0000' : '#003300';
        ctx.fillRect(-5, -5, 10, 25);
        
        // Ботинок
        ctx.fillStyle = '#2F4F4F';
        ctx.fillRect(-7, 20, 14, 8);
        
        ctx.restore();
        
        // Правая нога
        ctx.save();
        ctx.translate(this.width/6, this.height/3 - 10);
        ctx.rotate(-this.legPosition);
        
        ctx.fillStyle = this.isDamaged ? '#8B0000' : '#003300';
        ctx.fillRect(-5, -5, 10, 25);
        
        // Ботинок
        ctx.fillStyle = '#2F4F4F';
        ctx.fillRect(-7, 20, 14, 8);
        
        ctx.restore();
        
        // Плащ при прыжке
        if (!this.isOnGround) {
            ctx.fillStyle = 'rgba(0, 100, 0, 0.7)';
            ctx.beginPath();
            ctx.moveTo(-this.width/4, -this.height/3);
            ctx.quadraticCurveTo(0, this.height/4, this.width/4, -this.height/3);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}