        class GardenClicker {
            constructor() {
                this.gameState = {
                    seeds: 0,
                    seedsPerSecond: 0,
                    totalSeeds: 0,
                    clickPower: 1,
                    prestigeLevel: 0,
                    celestialFlowers: 0,
                    
                    buildings: {
                        sunflower: { owned: 0, baseCost: 15, baseProduction: 1 },
                        tulip: { owned: 0, baseCost: 120, baseProduction: 8 },
                        rose: { owned: 0, baseCost: 600, baseProduction: 40 },
                        orchid: { owned: 0, baseCost: 2500, baseProduction: 180 },
                        bonsai: { owned: 0, baseCost: 12000, baseProduction: 800 },
                        magicTree: { owned: 0, baseCost: 65000, baseProduction: 4200 }
                    },
                    
                    upgrades: {
                        fertilizer: { owned: false, cost: 75, multiplier: 2 },
                        greenhouse: { owned: false, cost: 750, multiplier: 2.5 },
                        rainbow: { owned: false, cost: 7500, multiplier: 3 },
                        fairy: { owned: false, cost: 50000, multiplier: 5 }
                    }
                };

                this.plantEvolution = ['🌱', '🌿', '🌾', '🌻', '🌺', '🌸', '🌼', '🌷', '🌹', '🌰'];
                this.achievements = [];
                this.achievementDefinitions = [];
                
                this.init();
            }

            init() {
                this.loadGame();
                this.setupEventListeners();
                this.gameLoop();
                this.checkAchievements();
                this.createShop();
            }

            setupEventListeners() {
                const mainPlant = document.getElementById('mainPlant');
                mainPlant.addEventListener('click', (e) => this.clickPlant(e));
                
                document.getElementById('prestigeBtn').addEventListener('click', () => this.prestige());
                document.getElementById('hardResetBtn').addEventListener('click', () => this.hardReset());
                
                setInterval(() => this.saveGame(), 5000);
            }

            clickPlant(e) {
                const clickPower = this.gameState.clickPower * (1 + this.gameState.celestialFlowers * 0.1);
                this.gameState.seeds += clickPower;
                this.gameState.totalSeeds += clickPower;
                
                this.createClickEffect(e, `+${Math.floor(clickPower)}`);
                
                this.evolvePlant();
                
                this.updateDisplay();
                this.checkAchievements();
            }

            createClickEffect(e, text) {
                const effect = document.createElement('div');
                effect.className = 'click-effect';
                effect.textContent = text;
                effect.style.left = (e.offsetX - 20) + 'px';
                effect.style.top = (e.offsetY - 20) + 'px';
                
                e.target.parentElement.appendChild(effect);
                
                setTimeout(() => effect.remove(), 1000);
            }

            evolvePlant() {
                const mainPlant = document.getElementById('mainPlant');
                const level = Math.min(Math.floor(this.gameState.totalSeeds / 100), this.plantEvolution.length - 1);
                mainPlant.textContent = this.plantEvolution[level];
            }

            createShop() {
                const basicShop = document.getElementById('basicShop');
                const upgradeShop = document.getElementById('upgradeShop');

                basicShop.innerHTML = '';
                upgradeShop.innerHTML = '';

                const buildingData = {
                    sunflower: { icon: '🌻', name: 'Girassol', desc: 'Produz 1 semente/seg' },
                    tulip: { icon: '🌷', name: 'Tulipa', desc: 'Produz 8 sementes/seg' },
                    rose: { icon: '🌹', name: 'Rosa', desc: 'Produz 40 sementes/seg' },
                    orchid: { icon: '🌺', name: 'Orquídea', desc: 'Produz 180 sementes/seg' },
                    bonsai: { icon: '🌳', name: 'Bonsai', desc: 'Produz 800 sementes/seg' },
                    magicTree: { icon: '🌲', name: 'Árvore Mágica', desc: 'Produz 4200 sementes/seg' }
                };

                Object.entries(buildingData).forEach(([key, data]) => {
                    const building = this.gameState.buildings[key];
                    const cost = Math.floor(building.baseCost * Math.pow(1.25, building.owned));
                    
                    const shopItem = document.createElement('div');
                    shopItem.className = 'shop-item';
                    shopItem.dataset.type = 'building';
                    shopItem.dataset.key = key;
                    shopItem.dataset.cost = cost;
                    shopItem.innerHTML = `
                        <span class="item-icon">${data.icon}</span>
                        <div class="item-info">
                            <div class="item-name">${data.name}</div>
                            <div class="item-description">${data.desc}</div>
                            <div class="item-cost">🌾 ${cost.toLocaleString()} sementes</div>
                        </div>
                        <div class="item-owned">${building.owned}</div>
                    `;
                    
                    shopItem.addEventListener('click', () => {
                        console.log(`Clicado em: ${key}, Custo: ${cost}, Sementes: ${this.gameState.seeds}`);
                        this.buyBuilding(key);
                    });
                    
                    basicShop.appendChild(shopItem);
                });

                const upgradeData = {
                    fertilizer: { icon: '🧪', name: 'Fertilizante Mágico', desc: '2x produção de todas as plantas' },
                    greenhouse: { icon: '🏠', name: 'Estufa Encantada', desc: '2.5x produção de todas as plantas' },
                    rainbow: { icon: '🌈', name: 'Arco-íris', desc: '3x produção de todas as plantas' },
                    fairy: { icon: '🧚', name: 'Fada do Jardim', desc: '5x produção de todas as plantas' }
                };

                Object.entries(upgradeData).forEach(([key, data]) => {
                    const upgrade = this.gameState.upgrades[key];
                    
                    if (!upgrade.owned) {
                        const shopItem = document.createElement('div');
                        shopItem.className = 'shop-item';
                        shopItem.dataset.type = 'upgrade';
                        shopItem.dataset.key = key;
                        shopItem.dataset.cost = upgrade.cost;
                        shopItem.innerHTML = `
                            <span class="item-icon">${data.icon}</span>
                            <div class="item-info">
                                <div class="item-name">${data.name}</div>
                                <div class="item-description">${data.desc}</div>
                                <div class="item-cost">🌾 ${upgrade.cost.toLocaleString()} sementes</div>
                            </div>
                            <div class="item-status">💎 Única</div>
                        `;
                        
                        shopItem.addEventListener('click', () => {
                            console.log(`Clicado em upgrade: ${key}, Custo: ${upgrade.cost}, Sementes: ${this.gameState.seeds}`);
                            this.buyUpgrade(key);
                        });
                        
                        upgradeShop.appendChild(shopItem);
                    }
                });

                this.updateAchievementsList();
                this.updateAffordability();
            }

            buyBuilding(type) {
                console.log(`Tentando comprar: ${type}`);
                const building = this.gameState.buildings[type];
                const cost = Math.floor(building.baseCost * Math.pow(1.25, building.owned));
                
                console.log(`Custo: ${cost}, Sementes: ${this.gameState.seeds}`);
                
                if (this.gameState.seeds >= cost) {
                    this.gameState.seeds -= cost;
                    building.owned++;
                    console.log(`Compra bem-sucedida! ${type} agora tem ${building.owned}`);
                    
                    this.updateSeedsPerSecond();
                    this.updateDisplay();
                    this.updateGardenDisplay();
                    this.checkAchievements();
                    this.createShop();
                } else {
                    console.log('Sementes insuficientes!');
                }
            }

            buyUpgrade(type) {
                console.log(`Tentando comprar upgrade: ${type}`);
                const upgrade = this.gameState.upgrades[type];
                
                console.log(`Custo: ${upgrade.cost}, Sementes: ${this.gameState.seeds}, Owned: ${upgrade.owned}`);
                
                if (this.gameState.seeds >= upgrade.cost && !upgrade.owned) {
                    this.gameState.seeds -= upgrade.cost;
                    upgrade.owned = true;
                    this.gameState.clickPower *= upgrade.multiplier;
                    console.log(`Upgrade comprado! Novo clickPower: ${this.gameState.clickPower}`);
                    
                    this.updateSeedsPerSecond();
                    this.updateDisplay();
                    this.updateGardenDisplay();
                    this.checkAchievements();
                    this.createShop();
                    this.showAchievement(`🌟 Melhoria desbloqueada: ${this.getUpgradeName(type)}!`);
                } else {
                    console.log('Não pode comprar upgrade!');
                }
            }

            getUpgradeName(type) {
                const names = {
                    fertilizer: 'Fertilizante Mágico',
                    greenhouse: 'Estufa Encantada',
                    rainbow: 'Arco-íris Dourado',
                    fairy: 'Fada do Jardim'
                };
                return names[type] || type;
            }

            hardReset() {
                const confirmed = confirm('⚠️ ATENÇÃO: Isso irá apagar TODO o seu progresso permanentemente!\n\n🗑️ Você perdendo:\n• Todas as sementes\n• Todas as plantas\n• Todas as melhorias\n• Nível de prestígio\n• Flores sagradas\n• Todas as conquistas\n\nTem certeza que deseja continuar?');
                
                if (confirmed) {
                    const doubleConfirm = confirm('🚨 ÚLTIMA CHANCE!\n\nEsta ação é IRREVERSÍVEL!\nTodo seu progresso será perdido para sempre.\n\nClique OK para DELETAR TUDO ou Cancel para manter seu progresso.');
                    
                    if (doubleConfirm) {

                        localStorage.removeItem('gardenClickerSave');
                        
                        this.gameState = {
                            seeds: 0,
                            seedsPerSecond: 0,
                            totalSeeds: 0,
                            clickPower: 1,
                            prestigeLevel: 0,
                            celestialFlowers: 0,
                            
                            buildings: {
                                sunflower: { owned: 0, baseCost: 15, baseProduction: 1 },
                                tulip: { owned: 0, baseCost: 120, baseProduction: 8 },
                                rose: { owned: 0, baseCost: 600, baseProduction: 40 },
                                orchid: { owned: 0, baseCost: 2500, baseProduction: 180 },
                                bonsai: { owned: 0, baseCost: 12000, baseProduction: 800 },
                                magicTree: { owned: 0, baseCost: 65000, baseProduction: 4200 }
                            },
                            
                            upgrades: {
                                fertilizer: { owned: false, cost: 75, multiplier: 2 },
                                greenhouse: { owned: false, cost: 750, multiplier: 2.5 },
                                rainbow: { owned: false, cost: 7500, multiplier: 3 },
                                fairy: { owned: false, cost: 50000, multiplier: 5 }
                            }
                        };
                        
                        this.achievements = [];
                        
                        document.getElementById('mainPlant').textContent = '🌱';
                        
                        this.updateSeedsPerSecond();
                        this.updateDisplay();
                        this.updateGardenDisplay();
                        this.checkAchievements();
                        this.createShop();
                        
                        this.showAchievement('🗑️ Progresso completamente resetado! Começando do zero...');
                        console.log('Hard reset executado com sucesso!');
                    }
                }
            }

            updateSeedsPerSecond() {
                let sps = 0;
                let multiplier = 1;
                
                Object.values(this.gameState.upgrades).forEach(upgrade => {
                    if (upgrade.owned) {
                        multiplier *= upgrade.multiplier;
                    }
                });
                
                multiplier *= (1 + this.gameState.celestialFlowers * 0.2);
                
                Object.values(this.gameState.buildings).forEach(building => {
                    sps += building.owned * building.baseProduction * multiplier;
                });
                
                this.gameState.seedsPerSecond = sps;
            }

            prestige() {
                if (this.gameState.totalSeeds >= 1000) {
                    const newFlowers = Math.floor(this.gameState.totalSeeds / 1000);
                    this.gameState.celestialFlowers += newFlowers;
                    this.gameState.prestigeLevel++;
                    
                    this.gameState.seeds = 0;
                    this.gameState.totalSeeds = 0;
                    this.gameState.clickPower = 1;
                    
                    Object.values(this.gameState.buildings).forEach(building => {
                        building.owned = 0;
                    });
                    
                    Object.values(this.gameState.upgrades).forEach(upgrade => {
                        upgrade.owned = false;
                    });
                    
                    this.updateSeedsPerSecond();
                    this.updateDisplay();
                    this.updateGardenDisplay();
                    this.createShop();
                    this.showAchievement(`✨ Jardim Renascido! +${newFlowers} Flores Sagradas!`);
                }
            }

            updateGardenDisplay() {
                const gardenGrid = document.getElementById('gardenGrid');
                gardenGrid.innerHTML = '';
                
                Object.entries(this.gameState.buildings).forEach(([key, building]) => {
                    const data = {
                        sunflower: '🌻',
                        tulip: '🌷', 
                        rose: '🌹',
                        orchid: '🌺',
                        bonsai: '🌳',
                        magicTree: '🌲'
                    };
                    
                    for (let i = 0; i < Math.min(building.owned, 20); i++) {
                        const slot = document.createElement('div');
                        slot.className = 'plant-slot';
                        slot.textContent = data[key];
                        gardenGrid.appendChild(slot);
                    }
                });
            }

            checkAchievements() {
                const achievementDefinitions = [
                    { id: 'first_click', condition: () => this.gameState.totalSeeds >= 1, message: '🌱 Primeira semente colhida!', title: 'Jardineiro Iniciante' },
                    { id: 'first_building', condition: () => Object.values(this.gameState.buildings).some(b => b.owned > 0), message: '🏠 Primeira planta comprada!', title: 'Primeiro Investimento' },
                    { id: 'hundred_seeds', condition: () => this.gameState.totalSeeds >= 100, message: '💯 100 sementes coletadas!', title: 'Colecionador' },
                    { id: 'thousand_seeds', condition: () => this.gameState.totalSeeds >= 1000, message: '🎉 1000 sementes! Prestígio desbloqueado!', title: 'Milestone Épico' },
                    { id: 'first_upgrade', condition: () => Object.values(this.gameState.upgrades).some(u => u.owned), message: '⭐ Primeira melhoria comprada!', title: 'Inovador' },  
                    { id: 'ten_buildings', condition: () => Object.values(this.gameState.buildings).reduce((sum, b) => sum + b.owned, 0) >= 10, message: '🌿 10 plantas no jardim!', title: 'Jardim Próspero' },
                    { id: 'first_prestige', condition: () => this.gameState.prestigeLevel >= 1, message: '✨ Primeiro renascimento!', title: 'Renascimento' },
                    { id: 'five_thousand_seeds', condition: () => this.gameState.totalSeeds >= 5000, message: '🌟 5000 sementes coletadas!', title: 'Mestre Jardineiro' }
                ];

                this.achievementDefinitions = achievementDefinitions;

                achievementDefinitions.forEach(achievement => {
                    if (achievement.condition() && !this.achievements.includes(achievement.id)) {
                        this.achievements.push(achievement.id);
                        this.showAchievement(achievement.message);
                    }
                });

                this.updateAchievementsList();
            }

            updateAchievementsList() {
                const achievementsList = document.getElementById('achievementsList');
                if (!achievementsList) return;
                
                achievementsList.innerHTML = '';

                if (this.achievementDefinitions) {
                    this.achievementDefinitions.forEach(achievement => {
                        const isUnlocked = this.achievements.includes(achievement.id);
                        const achievementItem = document.createElement('div');
                        achievementItem.className = `achievement-item ${isUnlocked ? '' : 'locked'}`;
                        achievementItem.innerHTML = `
                            <strong>${achievement.title}</strong><br>
                            ${isUnlocked ? achievement.message : '🔒 Conquista bloqueada'}
                        `;
                        achievementsList.appendChild(achievementItem);
                    });
                }
            }

            showAchievement(message) {
                const achievementEl = document.createElement('div');
                achievementEl.className = 'achievement';
                achievementEl.textContent = message;
                
                document.getElementById('achievements').appendChild(achievementEl);
                
                setTimeout(() => achievementEl.remove(), 4000);
            }

            updateAffordability() {
                document.querySelectorAll('.shop-item').forEach(item => {
                    const cost = parseInt(item.dataset.cost);
                    const currentSeeds = Math.floor(this.gameState.seeds);
                    
                    if (currentSeeds >= cost) {
                        item.classList.add('affordable');
                    } else {
                        item.classList.remove('affordable');
                    }
                });
            }

            updateDisplay() {
                document.getElementById('seeds').textContent = Math.floor(this.gameState.seeds).toLocaleString();
                document.getElementById('sps').textContent = Math.floor(this.gameState.seedsPerSecond).toLocaleString();
                document.getElementById('prestige').textContent = this.gameState.prestigeLevel;
                document.getElementById('celestialFlowers').textContent = this.gameState.celestialFlowers;
                
                const progress = Math.min((this.gameState.totalSeeds / 1000) * 100, 100);
                document.getElementById('prestigeProgress').style.width = progress + '%';
                
                const prestigeBtn = document.getElementById('prestigeBtn');
                if (this.gameState.totalSeeds >= 1000) {
                    prestigeBtn.style.display = 'inline-block';
                    const flowers = Math.floor(this.gameState.totalSeeds / 1000);
                    prestigeBtn.textContent = `🌟 Renascer (+${flowers} Flores Sagradas)`;
                } else {
                    prestigeBtn.style.display = 'none';
                }
                
                this.updateAffordability();
                this.updateAchievementsList();
            }

            gameLoop() {
                this.gameState.seeds += this.gameState.seedsPerSecond / 60;
                this.gameState.totalSeeds += this.gameState.seedsPerSecond / 60;
                
                this.updateDisplay();
                this.evolvePlant();
                
                requestAnimationFrame(() => this.gameLoop());
            }

            saveGame() {
                localStorage.setItem('gardenClickerSave', JSON.stringify({
                    gameState: this.gameState,
                    achievements: this.achievements
                }));
            }

            loadGame() {
                const save = localStorage.getItem('gardenClickerSave');
                if (save) {
                    try {
                        const data = JSON.parse(save);
                        this.gameState = { ...this.gameState, ...data.gameState };
                        this.achievements = data.achievements || [];
                        this.updateSeedsPerSecond();
                    } catch (e) {
                        console.log('Erro ao carregar save, usando dados padrão');
                    }
                }
            }
        }

        window.addEventListener('load', () => {
            new GardenClicker();
        });