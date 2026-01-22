/**
 * Drawing Canvas - Handles all canvas drawing operations
 */
class DrawingCanvas {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Drawing state
        this.isDrawing = false;
        this.isEnabled = false;
        this.tool = 'brush';
        this.color = '#000000';
        this.brushSize = 8;
        this.lastX = 0;
        this.lastY = 0;

        // History for undo
        this.history = [];
        this.historyIndex = -1;
        this.maxHistory = 50;

        // Stroke buffer for smooth lines
        this.strokeBuffer = [];

        // Callbacks
        this.onDraw = null;
        this.onClear = null;
        this.onUndo = null;

        this.init();
    }

    /**
     * Initialize canvas
     */
    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.stopDrawing());
        this.canvas.addEventListener('mouseout', () => this.stopDrawing());

        // Touch events
        this.canvas.addEventListener('touchstart', (e) => this.handleTouch(e, 'start'));
        this.canvas.addEventListener('touchmove', (e) => this.handleTouch(e, 'move'));
        this.canvas.addEventListener('touchend', () => this.stopDrawing());
        this.canvas.addEventListener('touchcancel', () => this.stopDrawing());

        // Prevent scrolling while drawing
        this.canvas.addEventListener('touchmove', (e) => {
            if (this.isEnabled) e.preventDefault();
        }, { passive: false });

        // Initial clear
        this.clear(false);
    }

    /**
     * Resize canvas to fit container
     */
    resizeCanvas() {
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();

        // Store current drawing
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);

        // Resize
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;

        // Restore drawing (scaled)
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Note: This is a simple resize, ideally we'd scale the drawing
    }

    /**
     * Get coordinates from mouse/touch event
     */
    getCoords(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;

        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    /**
     * Handle touch events
     */
    handleTouch(e, type) {
        if (!this.isEnabled) return;

        const touch = e.touches[0];
        const mouseEvent = {
            clientX: touch.clientX,
            clientY: touch.clientY
        };

        if (type === 'start') {
            this.startDrawing(mouseEvent);
        } else if (type === 'move') {
            this.draw(mouseEvent);
        }
    }

    /**
     * Start drawing
     */
    startDrawing(e) {
        if (!this.isEnabled) return;

        this.isDrawing = true;
        const coords = this.getCoords(e);
        this.lastX = coords.x;
        this.lastY = coords.y;
        this.strokeBuffer = [{ x: coords.x, y: coords.y }];

        if (this.tool === 'fill') {
            this.fill(coords.x, coords.y);
            return;
        }

        // Draw a dot for single clicks
        this.ctx.beginPath();
        this.ctx.arc(coords.x, coords.y, this.brushSize / 2, 0, Math.PI * 2);
        this.ctx.fillStyle = this.tool === 'eraser' ? '#ffffff' : this.color;
        this.ctx.fill();

        // Emit draw event
        if (this.onDraw) {
            this.onDraw({
                type: 'stroke-start',
                x: coords.x,
                y: coords.y,
                color: this.tool === 'eraser' ? '#ffffff' : this.color,
                size: this.brushSize,
                tool: this.tool
            });
        }
    }

    /**
     * Draw on canvas
     */
    draw(e) {
        if (!this.isDrawing || !this.isEnabled || this.tool === 'fill') return;

        const coords = this.getCoords(e);
        this.strokeBuffer.push({ x: coords.x, y: coords.y });

        // Set drawing style
        this.ctx.strokeStyle = this.tool === 'eraser' ? '#ffffff' : this.color;
        this.ctx.lineWidth = this.brushSize;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        // Draw line with smoothing
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);

        // Apply smoothing if we have enough points
        if (this.strokeBuffer.length > 2) {
            const last = this.strokeBuffer.length - 1;
            const xc = (this.strokeBuffer[last].x + this.strokeBuffer[last - 1].x) / 2;
            const yc = (this.strokeBuffer[last].y + this.strokeBuffer[last - 1].y) / 2;
            this.ctx.quadraticCurveTo(this.strokeBuffer[last - 1].x, this.strokeBuffer[last - 1].y, xc, yc);
        } else {
            this.ctx.lineTo(coords.x, coords.y);
        }

        this.ctx.stroke();

        // Emit draw event
        if (this.onDraw) {
            this.onDraw({
                type: 'stroke-move',
                x: coords.x,
                y: coords.y,
                fromX: this.lastX,
                fromY: this.lastY,
                color: this.tool === 'eraser' ? '#ffffff' : this.color,
                size: this.brushSize
            });
        }

        this.lastX = coords.x;
        this.lastY = coords.y;
    }

    /**
     * Stop drawing
     */
    stopDrawing() {
        if (this.isDrawing && this.isEnabled) {
            this.isDrawing = false;
            this.saveToHistory();

            // Emit stroke end
            if (this.onDraw) {
                this.onDraw({ type: 'stroke-end' });
            }
        }
        this.strokeBuffer = [];
    }

    /**
     * Flood fill
     */
    fill(startX, startY) {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const pixels = imageData.data;

        startX = Math.floor(startX);
        startY = Math.floor(startY);

        const startPos = (startY * this.canvas.width + startX) * 4;
        const startR = pixels[startPos];
        const startG = pixels[startPos + 1];
        const startB = pixels[startPos + 2];

        // Convert fill color to RGB
        const fillColor = this.hexToRgb(this.color);

        // Don't fill if same color
        if (startR === fillColor.r && startG === fillColor.g && startB === fillColor.b) {
            return;
        }

        const stack = [[startX, startY]];
        const visited = new Set();

        while (stack.length > 0) {
            const [x, y] = stack.pop();
            const key = `${x},${y}`;

            if (visited.has(key)) continue;
            if (x < 0 || x >= this.canvas.width || y < 0 || y >= this.canvas.height) continue;

            const pos = (y * this.canvas.width + x) * 4;

            if (!this.matchColor(pixels, pos, startR, startG, startB)) continue;

            pixels[pos] = fillColor.r;
            pixels[pos + 1] = fillColor.g;
            pixels[pos + 2] = fillColor.b;
            pixels[pos + 3] = 255;

            visited.add(key);

            stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
        }

        this.ctx.putImageData(imageData, 0, 0);
        this.saveToHistory();

        // Emit fill event
        if (this.onDraw) {
            this.onDraw({
                type: 'fill',
                x: startX,
                y: startY,
                color: this.color
            });
        }
    }

    /**
     * Check if pixel matches target color
     */
    matchColor(pixels, pos, r, g, b) {
        const tolerance = 32;
        return Math.abs(pixels[pos] - r) <= tolerance &&
            Math.abs(pixels[pos + 1] - g) <= tolerance &&
            Math.abs(pixels[pos + 2] - b) <= tolerance;
    }

    /**
     * Convert hex to RGB
     */
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 0, b: 0 };
    }

    /**
     * Save current state to history
     */
    saveToHistory() {
        // Remove future states if we're not at the end
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }

        // Add current state
        this.history.push(this.canvas.toDataURL());

        // Limit history size
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        } else {
            this.historyIndex++;
        }
    }

    /**
     * Undo last action
     */
    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            const img = new Image();
            img.onload = () => {
                this.ctx.fillStyle = '#ffffff';
                this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
                this.ctx.drawImage(img, 0, 0);
            };
            img.src = this.history[this.historyIndex];

            if (this.onUndo) {
                this.onUndo();
            }
        }
    }

    /**
     * Clear canvas
     */
    clear(emit = true) {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.history = [];
        this.historyIndex = -1;
        this.saveToHistory();

        if (emit && this.onClear) {
            this.onClear();
        }
    }

    /**
     * Set tool
     */
    setTool(tool) {
        this.tool = tool;
        this.canvas.style.cursor = tool === 'fill' ? 'crosshair' : 'crosshair';
    }

    /**
     * Set color
     */
    setColor(color) {
        this.color = color;
    }

    /**
     * Set brush size
     */
    setBrushSize(size) {
        this.brushSize = size;
    }

    /**
     * Enable/disable drawing
     */
    setEnabled(enabled) {
        this.isEnabled = enabled;
        this.canvas.style.cursor = enabled ? 'crosshair' : 'default';
    }

    /**
     * Draw received data from server
     */
    drawFromData(data) {
        switch (data.type) {
            case 'stroke-start':
                this.ctx.beginPath();
                this.ctx.arc(data.x, data.y, data.size / 2, 0, Math.PI * 2);
                this.ctx.fillStyle = data.color;
                this.ctx.fill();
                break;

            case 'stroke-move':
                this.ctx.strokeStyle = data.color;
                this.ctx.lineWidth = data.size;
                this.ctx.lineCap = 'round';
                this.ctx.lineJoin = 'round';
                this.ctx.beginPath();
                this.ctx.moveTo(data.fromX, data.fromY);
                this.ctx.lineTo(data.x, data.y);
                this.ctx.stroke();
                break;

            case 'fill':
                const originalColor = this.color;
                this.color = data.color;
                this.fill(data.x, data.y);
                this.color = originalColor;
                break;

            case 'stroke-end':
                // No action needed
                break;

            case 'clear':
                this.clear(false);
                break;
        }
    }

    /**
     * Replay drawing sequence
     */
    async replayDrawing(drawingData, speed = 1) {
        this.clear(false);

        for (const data of drawingData) {
            await new Promise(resolve => setTimeout(resolve, data.timestamp / speed));
            this.drawFromData(data);
        }
    }
}

// Global canvas instance will be created when needed
window.DrawingCanvas = DrawingCanvas;
