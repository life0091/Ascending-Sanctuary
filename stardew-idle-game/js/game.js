// Sprout Valley - Idle Farming RPG Game
// Main Game Class

class FarmingGame {
    constructor() {
        this.canvas = document.getElementById('farmCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Grid settings
        this.tileSize = 32;
        this.gridWidth = 25;
        this.gridHeight = 19;

        // Character (RPG + Virtual Pet)
        this.character = {
            name: "Farmer Sam",
            x: 12,
            y: 9,
            level: 1,
            xp: 0,
            xpToNext: 100,

            // RPG Stats
            energy: 100,
            maxEnergy: 100,
            farmingSkill: 1,
            speedSkill: 1,

            // Virtual Pet Stats
            happiness: 100,
            hunger: 0,
            mood: 'happy',
            lastFed: Date.now(),
            lastPetted: Date.now(),

            // Movement
            facing: 'down',
            isMoving: false,
            moveProgress: 0,
            targetX: 12,
            targetY: 9
        };

        // Farm grid
        this.farmGrid = [];
        this.initializeFarmGrid();

        // Inventory
        this.inventory = {
            seeds: 20,
            wheat: 0,
            carrot: 0,
            tomato: 0,
            gold: 100,
            gems: 5
        };

        // Current tool
        this.currentTool = 'seeds';

        // Time system
        this.gameTime = {
            day: 1,
            season: 'Spring',
            hour: 6,
            minute: 0,
            timeSpeed: 1 // 1 minute per second
        };

        // Idle automation
        this.autoWater = false;
        this.autoHarvest = false;

        // Input
        this.keys = {};
        this.lastMoveTime = 0;
        this.moveDelay = 200;

        // Game loop
        this.lastUpdate = Date.now();
        this.lastTimeUpdate = Date.now();
        this.lastIdleUpdate = Date.now();
        this.lastNeedsUpdate = Date.now();

        this.setupEventListeners();
        this.updateUI();
        this.gameLoop();
    }

    initializeFarmGrid() {
        for (let y = 0; y < this.gridHeight; y++) {
            this.farmGrid[y] = [];
            for (let x = 0; x < this.gridWidth; x++) {
                this.farmGrid[y][x] = {
                    type: 'grass', // grass, tilled, planted, watered
                    crop: null,
                    growthStage: 0,
                    maxGrowth: 4,
                    lastWatered: null,
                    waterDuration: 60000 // 1 minute
                };
            }
        }
    }

    setupEventListeners() {
        // Keyboard input
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;

            // Number keys for tool selection
            if (e.key >= '1' && e.key <= '5') {
                const tools = ['hoe', 'water', 'seeds', 'harvest'];
                this.selectTool(tools[parseInt(e.key) - 1]);
            }

            // Space for action
            if (e.key === ' ') {
                e.preventDefault();
                this.performAction();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        // Prevent default arrow key scrolling
        window.addEventListener('keydown', (e) => {
            if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
        });
    }

    gameLoop() {
        const now = Date.now();
        const deltaTime = now - this.lastUpdate;
        this.lastUpdate = now;

        this.handleInput(deltaTime);
        this.updateCharacterMovement(deltaTime);
        this.updateTime(deltaTime);
        this.updateCrops(deltaTime);
        this.updateCharacterNeeds(deltaTime);
        this.handleIdleAutomation(deltaTime);
        this.render();

        requestAnimationFrame(() => this.gameLoop());
    }

    handleInput(deltaTime) {
        const now = Date.now();
        if (now - this.lastMoveTime < this.moveDelay / this.character.speedSkill) {
            return;
        }

        let dx = 0;
        let dy = 0;

        if (this.keys['w'] || this.keys['arrowup']) {
            dy = -1;
            this.character.facing = 'up';
        }
        if (this.keys['s'] || this.keys['arrowdown']) {
            dy = 1;
            this.character.facing = 'down';
        }
        if (this.keys['a'] || this.keys['arrowleft']) {
            dx = -1;
            this.character.facing = 'left';
        }
        if (this.keys['d'] || this.keys['arrowright']) {
            dx = 1;
            this.character.facing = 'right';
        }

        if (dx !== 0 || dy !== 0) {
            const newX = this.character.x + dx;
            const newY = this.character.y + dy;

            if (this.isValidPosition(newX, newY)) {
                this.character.x = newX;
                this.character.y = newY;
                this.lastMoveTime = now;

                // Walking costs energy
                this.character.energy = Math.max(0, this.character.energy - 0.1);
                this.updateUI();
            }
        }
    }

    isValidPosition(x, y) {
        return x >= 0 && x < this.gridWidth && y >= 0 && y < this.gridHeight;
    }

    updateCharacterMovement(deltaTime) {
        // Animation logic can be added here
    }

    performAction() {
        const tile = this.farmGrid[this.character.y][this.character.x];

        switch (this.currentTool) {
            case 'hoe':
                this.tillSoil(tile);
                break;
            case 'water':
                this.waterTile(tile);
                break;
            case 'seeds':
                this.plantSeed(tile);
                break;
            case 'harvest':
                this.harvestCrop(tile);
                break;
        }
    }

    tillSoil(tile) {
        if (tile.type === 'grass' && this.character.energy >= 2) {
            tile.type = 'tilled';
            this.character.energy -= 2;
            this.addXP(1);
            this.showMessage('Soil tilled!', 'success');
            this.updateUI();
        } else if (this.character.energy < 2) {
            this.showMessage('Not enough energy!', 'error');
        }
    }

    waterTile(tile) {
        if ((tile.type === 'tilled' || tile.type === 'planted') && this.character.energy >= 1) {
            tile.type = tile.crop ? 'planted' : 'tilled';
            tile.lastWatered = Date.now();
            this.character.energy -= 1;
            this.addXP(1);
            this.showMessage('Watered!', 'success');
            this.updateUI();
        } else if (this.character.energy < 1) {
            this.showMessage('Not enough energy!', 'error');
        }
    }

    plantSeed(tile) {
        if (tile.type === 'tilled' && this.inventory.seeds > 0 && this.character.energy >= 2) {
            tile.type = 'planted';
            tile.crop = this.getRandomCrop();
            tile.growthStage = 0;
            tile.maxGrowth = 4;
            tile.plantedTime = Date.now();
            this.inventory.seeds--;
            this.character.energy -= 2;
            this.addXP(3);
            this.showMessage(`Planted ${tile.crop.name} seeds!`, 'success');
            this.updateUI();
        } else if (this.inventory.seeds <= 0) {
            this.showMessage('No seeds!', 'error');
        } else if (this.character.energy < 2) {
            this.showMessage('Not enough energy!', 'error');
        }
    }

    harvestCrop(tile) {
        if (tile.type === 'planted' && tile.crop && tile.growthStage >= tile.maxGrowth) {
            const cropType = tile.crop.type;
            this.inventory[cropType]++;
            this.inventory.gold += tile.crop.value;

            const xpGain = 5 * this.character.farmingSkill;
            this.addXP(xpGain);

            // Increase happiness when harvesting
            this.character.happiness = Math.min(100, this.character.happiness + 5);

            this.showMessage(`Harvested ${tile.crop.name}! +${tile.crop.value} gold`, 'success');

            // Reset tile
            tile.type = 'tilled';
            tile.crop = null;
            tile.growthStage = 0;

            this.updateUI();
        } else if (!tile.crop) {
            this.showMessage('Nothing to harvest!', 'error');
        } else {
            this.showMessage('Crop not ready yet!', 'error');
        }
    }

    getRandomCrop() {
        const crops = [
            { name: 'Wheat', type: 'wheat', value: 15, growthTime: 15000 },
            { name: 'Carrot', type: 'carrot', value: 25, growthTime: 20000 },
            { name: 'Tomato', type: 'tomato', value: 35, growthTime: 25000 }
        ];
        return crops[Math.floor(Math.random() * crops.length)];
    }

    updateCrops(deltaTime) {
        const now = Date.now();

        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const tile = this.farmGrid[y][x];

                if (tile.type === 'planted' && tile.crop && tile.growthStage < tile.maxGrowth) {
                    const isWatered = tile.lastWatered && (now - tile.lastWatered < tile.waterDuration);

                    if (isWatered) {
                        const growthProgress = (now - tile.plantedTime) / tile.crop.growthTime;
                        tile.growthStage = Math.min(tile.maxGrowth, Math.floor(growthProgress * tile.maxGrowth));
                    }
                }
            }
        }
    }

    updateTime(deltaTime) {
        const now = Date.now();
        if (now - this.lastTimeUpdate < 1000) return;

        this.lastTimeUpdate = now;
        this.gameTime.minute += this.gameTime.timeSpeed;

        if (this.gameTime.minute >= 60) {
            this.gameTime.minute = 0;
            this.gameTime.hour++;

            if (this.gameTime.hour >= 24) {
                this.gameTime.hour = 0;
                this.gameTime.day++;
                this.showMessage(`Day ${this.gameTime.day} begins!`, 'info');

                // New day - restore energy
                this.character.energy = this.character.maxEnergy;

                if (this.gameTime.day % 28 === 0) {
                    this.nextSeason();
                }
            }

            // Energy regeneration each hour
            if (this.gameTime.hour % 2 === 0) {
                this.character.energy = Math.min(this.character.maxEnergy, this.character.energy + 5);
            }
        }

        this.updateUI();
    }

    nextSeason() {
        const seasons = ['Spring', 'Summer', 'Fall', 'Winter'];
        const currentIndex = seasons.indexOf(this.gameTime.season);
        this.gameTime.season = seasons[(currentIndex + 1) % 4];
        this.showMessage(`${this.gameTime.season} has arrived!`, 'info');
    }

    updateCharacterNeeds(deltaTime) {
        const now = Date.now();
        if (now - this.lastNeedsUpdate < 5000) return; // Update every 5 seconds

        this.lastNeedsUpdate = now;

        // Increase hunger over time
        this.character.hunger = Math.min(100, this.character.hunger + 1);

        // Decrease happiness based on hunger and energy
        if (this.character.hunger > 70) {
            this.character.happiness = Math.max(0, this.character.happiness - 2);
        }
        if (this.character.energy < 20) {
            this.character.happiness = Math.max(0, this.character.happiness - 1);
        }

        // Update mood based on happiness
        if (this.character.happiness > 75) {
            this.character.mood = 'happy';
        } else if (this.character.happiness > 50) {
            this.character.mood = 'content';
        } else if (this.character.happiness > 25) {
            this.character.mood = 'sad';
        } else {
            this.character.mood = 'unhappy';
        }

        this.updateUI();
    }

    handleIdleAutomation(deltaTime) {
        const now = Date.now();
        if (now - this.lastIdleUpdate < 2000) return; // Check every 2 seconds

        this.lastIdleUpdate = now;

        if (this.autoWater && this.character.level >= 5) {
            this.autoWaterCrops();
        }

        if (this.autoHarvest && this.character.level >= 8) {
            this.autoHarvestCrops();
        }
    }

    autoWaterCrops() {
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const tile = this.farmGrid[y][x];
                if (tile.type === 'planted' && tile.crop) {
                    const isWatered = tile.lastWatered && (Date.now() - tile.lastWatered < tile.waterDuration);
                    if (!isWatered) {
                        tile.lastWatered = Date.now();
                    }
                }
            }
        }
    }

    autoHarvestCrops() {
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const tile = this.farmGrid[y][x];
                if (tile.type === 'planted' && tile.crop && tile.growthStage >= tile.maxGrowth) {
                    const cropType = tile.crop.type;
                    this.inventory[cropType]++;
                    this.inventory.gold += tile.crop.value;

                    tile.type = 'tilled';
                    tile.crop = null;
                    tile.growthStage = 0;
                }
            }
        }
        this.updateUI();
    }

    // Character Interactions (Virtual Pet)
    feedCharacter() {
        if (this.inventory.wheat > 0) {
            this.inventory.wheat--;
            this.character.hunger = Math.max(0, this.character.hunger - 30);
            this.character.happiness = Math.min(100, this.character.happiness + 10);
            this.character.lastFed = Date.now();
            this.showMessage('Yum! Feeling better!', 'success');
            this.updateUI();
        } else {
            this.showMessage('No food in inventory!', 'error');
        }
    }

    restCharacter() {
        if (this.character.energy < this.character.maxEnergy) {
            this.character.energy = this.character.maxEnergy;
            this.character.happiness = Math.min(100, this.character.happiness + 5);
            this.showMessage('Feeling refreshed!', 'success');
            this.updateUI();
        } else {
            this.showMessage('Already well-rested!', 'info');
        }
    }

    petCharacter() {
        this.character.happiness = Math.min(100, this.character.happiness + 15);
        this.character.lastPetted = Date.now();
        this.showMessage('💕 So happy!', 'success');
        this.updateUI();
    }

    // Shop Functions
    buySeeds(cost) {
        if (this.inventory.gold >= cost) {
            this.inventory.gold -= cost;
            this.inventory.seeds += 10;
            this.showMessage('Bought 10 seeds!', 'success');
            this.updateUI();
        } else {
            this.showMessage('Not enough gold!', 'error');
        }
    }

    buyUpgrade(type) {
        const cost = 50;
        if (this.inventory.gold >= cost) {
            this.inventory.gold -= cost;

            if (type === 'farming') {
                this.character.farmingSkill++;
                this.showMessage(`Farming skill increased to ${this.character.farmingSkill}!`, 'success');
            } else if (type === 'speed') {
                this.character.speedSkill++;
                this.showMessage(`Speed increased to ${this.character.speedSkill}!`, 'success');
            }

            this.updateUI();
        } else {
            this.showMessage('Not enough gold!', 'error');
        }
    }

    // Tool Selection
    selectTool(tool) {
        this.currentTool = tool;

        // Update UI
        document.querySelectorAll('.inventory-item').forEach(item => {
            item.classList.remove('selected');
        });

        const toolElement = document.querySelector(`[data-tool="${tool}"]`);
        if (toolElement) {
            toolElement.classList.add('selected');
        }

        const toolNames = {
            'hoe': '⛏️ Hoe',
            'water': '💧 Watering Can',
            'seeds': '🌱 Seeds',
            'harvest': '🎃 Harvest'
        };

        document.getElementById('currentTool').textContent = toolNames[tool] || tool;
    }

    toggleAutoWater() {
        if (this.character.level >= 5) {
            this.autoWater = document.getElementById('autoWater').checked;
            this.showMessage(this.autoWater ? 'Auto-water enabled!' : 'Auto-water disabled!', 'info');
        } else {
            document.getElementById('autoWater').checked = false;
            this.showMessage('Unlock at level 5!', 'error');
        }
    }

    toggleAutoHarvest() {
        if (this.character.level >= 8) {
            this.autoHarvest = document.getElementById('autoHarvest').checked;
            this.showMessage(this.autoHarvest ? 'Auto-harvest enabled!' : 'Auto-harvest disabled!', 'info');
        } else {
            document.getElementById('autoHarvest').checked = false;
            this.showMessage('Unlock at level 8!', 'error');
        }
    }

    // XP and Leveling
    addXP(amount) {
        this.character.xp += amount;

        while (this.character.xp >= this.character.xpToNext) {
            this.character.xp -= this.character.xpToNext;
            this.character.level++;
            this.character.xpToNext = Math.floor(this.character.xpToNext * 1.5);
            this.character.maxEnergy += 10;
            this.character.energy = this.character.maxEnergy;

            this.showMessage(`🎉 Level Up! Now level ${this.character.level}!`, 'success');
        }

        this.updateUI();
    }

    // UI Updates
    updateUI() {
        // Character stats
        document.getElementById('level').textContent = this.character.level;
        document.getElementById('xpText').textContent = `${this.character.xp}/${this.character.xpToNext}`;
        document.getElementById('xpBar').style.width = `${(this.character.xp / this.character.xpToNext) * 100}%`;

        document.getElementById('energyText').textContent = `${Math.floor(this.character.energy)}/${this.character.maxEnergy}`;
        document.getElementById('energyBar').style.width = `${(this.character.energy / this.character.maxEnergy) * 100}%`;

        document.getElementById('farmingSkill').textContent = this.character.farmingSkill;
        document.getElementById('speedSkill').textContent = this.character.speedSkill;

        // Virtual pet stats
        document.getElementById('happinessText').textContent = `${Math.floor(this.character.happiness)}%`;
        document.getElementById('happinessBar').style.width = `${this.character.happiness}%`;

        document.getElementById('hungerText').textContent = `${Math.floor(this.character.hunger)}%`;
        document.getElementById('hungerBar').style.width = `${this.character.hunger}%`;

        // Mood
        const moods = {
            'happy': { emoji: '😊', text: 'Happy' },
            'content': { emoji: '🙂', text: 'Content' },
            'sad': { emoji: '😕', text: 'Sad' },
            'unhappy': { emoji: '😢', text: 'Unhappy' }
        };
        const mood = moods[this.character.mood];
        document.getElementById('moodEmoji').textContent = mood.emoji;
        document.getElementById('moodText').textContent = mood.text;

        // Inventory
        document.getElementById('seedCount').textContent = this.inventory.seeds;
        document.getElementById('wheatCount').textContent = this.inventory.wheat;
        document.getElementById('carrotCount').textContent = this.inventory.carrot;
        document.getElementById('tomatoCount').textContent = this.inventory.tomato;
        document.getElementById('goldCount').textContent = this.inventory.gold;
        document.getElementById('gemCount').textContent = this.inventory.gems;

        // Time
        const hour = this.gameTime.hour;
        const minute = this.gameTime.minute.toString().padStart(2, '0');
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);

        document.getElementById('season').textContent = this.gameTime.season;
        document.getElementById('day').textContent = `Day ${this.gameTime.day}`;
        document.getElementById('time').textContent = `${displayHour}:${minute} ${ampm}`;

        // Idle stats
        const cropsGrowing = this.countCropsGrowing();
        document.getElementById('cropsGrowing').textContent = cropsGrowing;

        const avgCropValue = 25;
        const goldPerMin = Math.floor((cropsGrowing / 20) * avgCropValue);
        document.getElementById('goldPerMin').textContent = goldPerMin;
    }

    countCropsGrowing() {
        let count = 0;
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                if (this.farmGrid[y][x].type === 'planted' && this.farmGrid[y][x].crop) {
                    count++;
                }
            }
        }
        return count;
    }

    showMessage(text, type = 'info') {
        const container = document.getElementById('messageContainer');
        const message = document.createElement('div');
        message.className = `message ${type}`;
        message.textContent = text;

        container.appendChild(message);

        setTimeout(() => {
            message.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => message.remove(), 300);
        }, 2000);
    }

    // Rendering
    render() {
        this.ctx.fillStyle = '#7cb342';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid
        this.drawGrid();

        // Draw tiles
        this.drawTiles();

        // Draw character
        this.drawCharacter();
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.lineWidth = 1;

        for (let x = 0; x <= this.gridWidth; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.tileSize, 0);
            this.ctx.lineTo(x * this.tileSize, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = 0; y <= this.gridHeight; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.tileSize);
            this.ctx.lineTo(this.canvas.width, y * this.tileSize);
            this.ctx.stroke();
        }
    }

    drawTiles() {
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const tile = this.farmGrid[y][x];
                const px = x * this.tileSize;
                const py = y * this.tileSize;

                // Draw tile based on type
                if (tile.type === 'tilled') {
                    this.ctx.fillStyle = '#8B4513';
                    this.ctx.fillRect(px, py, this.tileSize, this.tileSize);
                } else if (tile.type === 'planted') {
                    // Tilled soil
                    this.ctx.fillStyle = '#8B4513';
                    this.ctx.fillRect(px, py, this.tileSize, this.tileSize);

                    // Check if watered
                    const isWatered = tile.lastWatered && (Date.now() - tile.lastWatered < tile.waterDuration);
                    if (isWatered) {
                        this.ctx.fillStyle = 'rgba(64, 164, 223, 0.3)';
                        this.ctx.fillRect(px, py, this.tileSize, this.tileSize);
                    }

                    // Draw crop
                    if (tile.crop) {
                        this.drawCrop(px, py, tile.crop, tile.growthStage, tile.maxGrowth);
                    }
                }
            }
        }
    }

    drawCrop(x, y, crop, stage, maxStage) {
        const centerX = x + this.tileSize / 2;
        const centerY = y + this.tileSize / 2;

        // Growth stages
        if (stage === 0) {
            // Seed
            this.ctx.fillStyle = '#654321';
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, 2, 0, Math.PI * 2);
            this.ctx.fill();
        } else if (stage === 1) {
            // Sprout
            this.ctx.fillStyle = '#90EE90';
            this.ctx.fillRect(centerX - 2, centerY - 4, 4, 8);
        } else if (stage === 2) {
            // Growing
            this.ctx.fillStyle = '#228B22';
            this.ctx.fillRect(centerX - 3, centerY - 8, 6, 12);
            this.ctx.fillStyle = '#90EE90';
            this.ctx.fillRect(centerX - 4, centerY - 10, 3, 3);
            this.ctx.fillRect(centerX + 1, centerY - 10, 3, 3);
        } else if (stage === 3) {
            // Almost ready
            this.ctx.fillStyle = '#228B22';
            this.ctx.fillRect(centerX - 3, centerY - 10, 6, 14);
            this.ctx.fillStyle = '#FFD700';
            this.ctx.fillRect(centerX - 5, centerY - 12, 4, 4);
            this.ctx.fillRect(centerX + 1, centerY - 12, 4, 4);
        } else {
            // Fully grown
            this.ctx.fillStyle = '#228B22';
            this.ctx.fillRect(centerX - 4, centerY - 12, 8, 16);

            // Crop color based on type
            const colors = {
                'wheat': '#FFD700',
                'carrot': '#FF8C00',
                'tomato': '#FF6347'
            };
            this.ctx.fillStyle = colors[crop.type] || '#FFD700';
            this.ctx.beginPath();
            this.ctx.arc(centerX - 4, centerY - 10, 4, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.beginPath();
            this.ctx.arc(centerX + 4, centerY - 10, 4, 0, Math.PI * 2);
            this.ctx.fill();

            // Sparkle effect
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.fillRect(centerX - 1, centerY - 14, 2, 2);
        }
    }

    drawCharacter() {
        const px = this.character.x * this.tileSize;
        const py = this.character.y * this.tileSize;
        const centerX = px + this.tileSize / 2;
        const centerY = py + this.tileSize / 2;

        // Shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.ellipse(centerX, py + this.tileSize - 4, 8, 4, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Body
        this.ctx.fillStyle = '#4169E1';
        this.ctx.fillRect(centerX - 6, centerY - 4, 12, 12);

        // Head
        this.ctx.fillStyle = '#FFE0BD';
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY - 8, 6, 0, Math.PI * 2);
        this.ctx.fill();

        // Hat
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(centerX - 8, centerY - 12, 16, 4);
        this.ctx.fillRect(centerX - 6, centerY - 16, 12, 4);

        // Tool in hand
        if (this.currentTool === 'hoe') {
            this.ctx.strokeStyle = '#8B4513';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(centerX + 8, centerY);
            this.ctx.lineTo(centerX + 12, centerY - 8);
            this.ctx.stroke();
        }

        // Mood indicator
        const moodEmojis = {
            'happy': '😊',
            'content': '🙂',
            'sad': '😕',
            'unhappy': '😢'
        };
        this.ctx.font = '12px Arial';
        this.ctx.fillText(moodEmojis[this.character.mood], centerX + 8, centerY - 16);
    }
}

// Initialize game when page loads
let game;
window.addEventListener('load', () => {
    game = new FarmingGame();
});
