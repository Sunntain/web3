class Enemy {
    constructor(x, y, width, height, patrolRange = 100) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.patrolRange = patrolRange;
        
        this.startX = x;
        this.velocityX = 60;
        this.direction = Math.random() > 0.5 ? 1 : -1;
        this.animationTimer = Math.random() * Math.PI * 2;
        this.isMoving = true;
        this.changeDirectionTimer = 0;
        this.attackCooldown = 0;
        
        // Анимация
        this.legPosition = 0;
        this.armPosition = 0;
        this.headBob = 0;
        this.mouthOpen = 0;
    }
    
    update(deltaTime) {
        // Патрулирование
        this.x += this.velocityX * this.direction * deltaTime;
        this.isMoving = true;
        
        // Таймер смены направления
        this.changeDirectionTimer += deltaTime;
        if (this.changeDirectionTimer > 3) {
            if (Math.random() < 0.1) {
                this.direction *= -1;
                this.changeDirectionTimer = 0;
            }
        }
        
        // Разворот при достижении границы
        if (this.x > this.startX + this.patrolRange) {
            this.direction = -1;
            this.changeDirectionTimer = 0;
        } else if (this.x < this.startX - this.patrolRange) {
            this.direction = 1;
            this.changeDirectionTimer = 0;
        }
        
        // Пауза на краю
        if (Math.abs(this.x - this.startX) >= this.patrolRange - 10) {
            this.isMoving = false;
        }
        
        // Обновление анимации
        this.animationTimer += deltaTime * 8;
        if (this.isMoving) {
            this.legPosition = Math.sin(this.animationTimer) * 0.4;
            this.armPosition = Math.sin(this.animationTimer + Math.PI) * 0.4;
            this.headBob = Math.sin(this.animationTimer * 1.5) * 3;
            this.mouthOpen = Math.sin(this.animationTimer * 3) * 0.2 + 0.3;
        } else {
            this.legPosition *= 0.8;
            this.armPosition *= 0.8;
            this.headBob *= 0.8;
            this.mouthOpen = Math.sin(this.animationTimer * 0.5) * 0.1 + 0.2;
        }
        
        // КД атаки
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
    }
    
    draw(ctx) {
        ctx.save();
        
        // Позиция для рисования
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(centerX, this.y + this.height + 4, 
                   this.width / 3, this.height / 12, 
                   0, 0, Math.PI * 2);
        ctx.fill();
        
        // Перемещаем контекст
        ctx.translate(centerX, centerY);
        
        // Отражение если смотрит влево
        if (this.direction < 0) {
            ctx.scale(-1, 1);
        }
        
        // Тело гоблина (зеленое)
        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.ellipse(0, 0, this.width/3, this.height/3, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Живот (светло-зеленый)
        ctx.fillStyle = '#32CD32';
        ctx.beginPath();
        ctx.ellipse(0, this.height/12, this.width/4, this.height/4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Голова
        ctx.fillStyle = '#556B2F';
        ctx.beginPath();
        ctx.ellipse(0, -this.height/3 + this.headBob, 
                   this.width/4, this.width/4, 
                   0, 0, Math.PI * 2);
        ctx.fill();
        
        // Большие уши
        ctx.fillStyle = '#6B8E23';
        ctx.beginPath();
        // Левое ухо
        ctx.moveTo(-this.width/4, -this.height/3 - this.width/8 + this.headBob);
        ctx.lineTo(-this.width/6, -this.height/3 + this.width/8 + this.headBob);
        ctx.lineTo(-this.width/8, -this.height/3 + this.headBob);
        ctx.closePath();
        ctx.fill();
        
        // Правое ухо
        ctx.beginPath();
        ctx.moveTo(this.width/4, -this.height/3 - this.width/8 + this.headBob);
        ctx.lineTo(this.width/6, -this.height/3 + this.width/8 + this.headBob);
        ctx.lineTo(this.width/8, -this.height/3 + this.headBob);
        ctx.closePath();
        ctx.fill();
        
        // Глаза (красные)
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.ellipse(-this.width/10, -this.height/3 - this.width/20 + this.headBob, 
                   4, 5, 0, 0, Math.PI * 2);
        ctx.ellipse(this.width/10, -this.height/3 - this.width/20 + this.headBob, 
                   4, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Зрачки
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(-this.width/10, -this.height/3 - this.width/20 + this.headBob, 
                   2, 2, 0, 0, Math.PI * 2);
        ctx.ellipse(this.width/10, -this.height/3 - this.width/20 + this.headBob, 
                   2, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Большой нос
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.ellipse(0, -this.height/3 + this.width/20 + this.headBob, 
                   this.width/15, this.width/12, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Рот
        ctx.fillStyle = '#8B0000';
        ctx.beginPath();
        ctx.ellipse(0, -this.height/3 + this.width/6 + this.headBob, 
                   this.width/8, this.width/15 * this.mouthOpen, 
                   0, 0, Math.PI * 2);
        ctx.fill();
        
        // Зубы
        ctx.fillStyle = '#FFFFFF';
        for (let i = -2; i <= 2; i++) {
            if (i !== 0) {
                const toothX = i * (this.width/20);
                const toothWidth = this.width/30;
                const toothHeight = this.width/25;
                ctx.fillRect(toothX - toothWidth/2, 
                           -this.height/3 + this.width/6 - toothHeight/2 + this.headBob,
                           toothWidth, toothHeight);
            }
        }
        
        // Левая рука
        ctx.save();
        ctx.translate(-this.width/3, -this.height/8);
        ctx.rotate(this.armPosition);
        
        ctx.fillStyle = '#556B2F';
        ctx.fillRect(-5, -4, 20, 8);
        
        // Когти
        ctx.fillStyle = '#696969';
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(15 + i * 3, -2);
            ctx.lineTo(20 + i * 3, -6);
            ctx.lineTo(20 + i * 3, 2);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.restore();
        
        // Правая рука
        ctx.save();
        ctx.translate(this.width/3, -this.height/8);
        ctx.rotate(-this.armPosition);
        
        ctx.fillStyle = '#556B2F';
        ctx.fillRect(-15, -4, 20, 8);
        
        // Когти
        ctx.fillStyle = '#696969';
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-15 + i * 3, -2);
            ctx.lineTo(-20 + i * 3, -6);
            ctx.lineTo(-20 + i * 3, 2);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.restore();
        
        // Левая нога
        ctx.save();
        ctx.translate(-this.width/6, this.height/3 - 5);
        ctx.rotate(this.legPosition);
        
        ctx.fillStyle = '#2E8B57';
        ctx.fillRect(-6, -5, 12, 25);
        
        // Лапа
        ctx.fillStyle = '#556B2F';
        ctx.fillRect(-8, 20, 16, 10);
        
        ctx.restore();
        
        // Правая нога
        ctx.save();
        ctx.translate(this.width/6, this.height/3 - 5);
        ctx.rotate(-this.legPosition);
        
        ctx.fillStyle = '#2E8B57';
        ctx.fillRect(-6, -5, 12, 25);
        
        // Лапа
        ctx.fillStyle = '#556B2F';
        ctx.fillRect(-8, 20, 16, 10);
        
        ctx.restore();
        
        // Грязные пятна на теле
        ctx.fillStyle = 'rgba(139, 69, 19, 0.4)';
        for (let i = 0; i < 5; i++) {
            const spotX = (Math.random() - 0.5) * this.width/2;
            const spotY = (Math.random() - 0.5) * this.height/2;
            const spotSize = Math.random() * 5 + 2;
            ctx.beginPath();
            ctx.arc(spotX, spotY, spotSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Дубинка (если не двигается)
        if (!this.isMoving && this.attackCooldown <= 0) {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.width/2 - 5, -this.height/4, 40, 8);
            ctx.fillStyle = '#A0522D';
            ctx.beginPath();
            ctx.ellipse(this.width/2 + 35, -this.height/4, 10, 15, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    getBounds() {
        // Уменьшаем хитбокс для более честного геймплея
        return {
            x: this.x + this.width * 0.1,
            y: this.y + this.height * 0.1,
            width: this.width * 0.8,
            height: this.height * 0.9
        };
    }
}