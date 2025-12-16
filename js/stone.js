class Stone {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.collected = false;
        
        // Анимация
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() * 2 - 1) * 1.5;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.bobSpeed = Math.random() * 2 + 1;
        this.bobAmplitude = 5;
        this.glowPhase = Math.random() * Math.PI * 2;
        this.glowSpeed = Math.random() * 3 + 2;
    }
    
    update(deltaTime) {
        if (!this.collected) {
            this.rotation += this.rotationSpeed * deltaTime;
            this.bobOffset += this.bobSpeed * deltaTime;
            this.glowPhase += this.glowSpeed * deltaTime;
        }
    }
    
    draw(ctx) {
        if (this.collected) return;
        
        ctx.save();
        
        // Плавное движение
        const bobY = Math.sin(this.bobOffset) * this.bobAmplitude;
        const currentY = this.y + bobY;
        const centerX = this.x + this.width / 2;
        const centerY = currentY + this.height / 2;
        
        ctx.translate(centerX, centerY);
        ctx.rotate(this.rotation);
        
        // Свечение
        const glowIntensity = 0.3 + Math.sin(this.glowPhase) * 0.2;
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width / 2 + 5);
        gradient.addColorStop(0, `rgba(255, 193, 7, ${glowIntensity})`);
        gradient.addColorStop(0.7, `rgba(255, 193, 7, ${glowIntensity * 0.3})`);
        gradient.addColorStop(1, 'rgba(255, 193, 7, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2 + 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Основной камень
        ctx.fillStyle = '#FF9800';
        ctx.beginPath();
        
        // Неровная форма
        const numPoints = 8;
        for (let i = 0; i < numPoints; i++) {
            const angle = (i / numPoints) * Math.PI * 2;
            const radius = this.width / 2 * (0.7 + Math.sin(i * 1.5) * 0.3);
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        
        // Внутренняя деталь
        ctx.fillStyle = '#FF5722';
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Блики
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(-this.width / 6, -this.height / 6, this.width / 10, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.width / 5, this.height / 5, this.width / 12, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
    
    getBounds() {
        const bobY = Math.sin(this.bobOffset) * this.bobAmplitude;
        return {
            x: this.x,
            y: this.y + bobY,
            width: this.width,
            height: this.height
        };
    }
}