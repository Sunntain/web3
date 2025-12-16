class Platform {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }
    
    draw(ctx) {
        // Основная платформа
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        gradient.addColorStop(0, '#5D4037');
        gradient.addColorStop(0.5, '#795548');
        gradient.addColorStop(1, '#4E342E');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Верхняя часть
        ctx.fillStyle = '#3E2723';
        ctx.fillRect(this.x, this.y, this.width, 6);
        
        // Нижняя тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(this.x, this.y + this.height - 4, this.width, 4);
        
        // Боковые стороны
        ctx.fillStyle = '#4E342E';
        ctx.fillRect(this.x, this.y, 4, this.height);
        ctx.fillRect(this.x + this.width - 4, this.y, 4, this.height);
        
        // Текстура камней
        ctx.strokeStyle = 'rgba(62, 39, 35, 0.6)';
        ctx.lineWidth = 1;
        
        // Вертикальные линии
        const blockWidth = 40;
        for (let i = 1; i < Math.floor(this.width / blockWidth); i++) {
            const lineX = this.x + i * blockWidth;
            ctx.beginPath();
            ctx.moveTo(lineX, this.y);
            ctx.lineTo(lineX, this.y + this.height);
            ctx.stroke();
        }
        
        // Горизонтальные линии
        const blockHeight = 15;
        for (let i = 1; i < Math.floor(this.height / blockHeight); i++) {
            const lineY = this.y + i * blockHeight;
            ctx.beginPath();
            ctx.moveTo(this.x, lineY);
            ctx.lineTo(this.x + this.width, lineY);
            ctx.stroke();
        }
        
        // Детали
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        for (let i = 0; i < this.width / 20; i++) {
            const detailX = this.x + Math.random() * this.width;
            const detailY = this.y + Math.random() * this.height;
            const size = Math.random() * 3 + 1;
            ctx.beginPath();
            ctx.arc(detailX, detailY, size, 0, Math.PI * 2);
            ctx.fill();
        }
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