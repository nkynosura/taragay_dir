let game;

window.startGame = function() {
    document.getElementById('ui-layer').style.display = 'none';

    if (game) {
        game.scene.keys['MainScene'].scene.restart({ rocketType: 'vostok' });
        return;
    }

    const config = {
        type: Phaser.AUTO,
        width: 1280,
        height: 720,
        parent: 'game-container',
        transparent: true,
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH
        },
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: 150 },
                debug: false
            }
        },
        scene: MainScene
    };

    game = new Phaser.Game(config);
};

class MainScene extends Phaser.Scene {
    constructor() {
        super('MainScene');
    }

    init(data) {
        this.rocketType = data.rocketType || 'vostok';
        this.isGameOver = false;
        this.hoverMode = false;
        this.fuel = 100;
    }

    preload() {
        // HİÇBİR DIŞ GÖRSEL YOK: Gelişmiş SVG Data URI ile procedural Asset'ler
        
        // Vostok: Eski roket (Görseldeki "Phase 1: Legacy" BİREBİR SVG kopyası)
        const svgLegacy = `<svg width="200" height="300" viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#555;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#888;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#444;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect x="75" y="80" width="50" height="120" fill="url(#grad1)" stroke="#333" stroke-width="2"/>
  <rect x="70" y="80" width="60" height="10" fill="#444"/>
  <rect x="70" y="190" width="60" height="10" fill="#444"/>
  <path d="M100 30 L80 80 L120 80 Z" fill="none" stroke="#aaa" stroke-width="3"/>
  <rect x="35" y="150" width="40" height="25" rx="4" fill="#cc3333" stroke="#222"/>
  <text x="38" y="166" fill="#fff" font-family="sans-serif" font-size="8" font-weight="bold">TARAGAY</text>
  <rect x="125" y="150" width="20" height="30" rx="3" fill="#336644" stroke="#222"/>
  <line x1="80" y1="195" x2="30" y2="260" stroke="#bbb" stroke-width="4"/>
  <line x1="120" y1="195" x2="170" y2="260" stroke="#bbb" stroke-width="4"/>
  <ellipse cx="30" cy="260" rx="15" ry="4" fill="#777"/>
  <ellipse cx="170" cy="260" rx="15" ry="4" fill="#777"/>
  <path d="M85 200 L75 230 L125 230 L115 200 Z" fill="#222"/>
</svg>`;

        // Nola: Gelişmiş roket (Görseldeki "Phase 2: The Future" BİREBİR SVG kopyası)
        const svgFuture = `<svg width="200" height="300" viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#222;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#555;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#111;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect x="70" y="100" width="60" height="110" fill="url(#grad2)" stroke="#111" stroke-width="2"/>
  <rect x="30" y="70" width="140" height="30" fill="#4a7c59" rx="5"/>
  <ellipse cx="100" cy="90" rx="80" ry="20" fill="none" stroke="#ddd" stroke-width="3"/>
  <path d="M20 90 L100 20 L180 90" fill="none" stroke="#aaa" stroke-width="3"/>
  <circle cx="100" cy="85" r="12" fill="#fff" stroke="#888" stroke-width="2"/>
  <line x1="100" y1="85" x2="105" y2="80" stroke="#000" stroke-width="2"/>
  <path d="M60 70 Q 100 20 100 50" fill="none" stroke="#ccc" stroke-width="3"/>
  <path d="M140 70 Q 100 20 100 50" fill="none" stroke="#ccc" stroke-width="3"/>
  <line x1="60" y1="100" x2="20" y2="270" stroke="#ccc" stroke-width="4"/>
  <line x1="140" y1="100" x2="180" y2="270" stroke="#ccc" stroke-width="4"/>
  <line x1="80" y1="100" x2="60" y2="270" stroke="#aaa" stroke-width="3"/>
  <line x1="120" y1="100" x2="140" y2="270" stroke="#aaa" stroke-width="3"/>
  <ellipse cx="20" cy="270" rx="18" ry="5" fill="#999"/>
  <ellipse cx="180" cy="270" rx="18" ry="5" fill="#999"/>
  <path d="M80 210 L70 240 L130 240 L120 210 Z" fill="#111"/>
  <rect x="72" y="170" width="56" height="30" fill="#4a7c59" rx="3"/>
  <text x="76" y="182" fill="#fff" font-family="sans-serif" font-size="8" font-weight="bold">TARAGAY</text>
  <text x="74" y="194" fill="#fff" font-family="sans-serif" font-size="5">YALOVA UNIV.</text>
</svg>`;

        this.load.image('vostok', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgLegacy));
        this.load.image('nola', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgFuture));

        // Partikül Sprite'ı
        let gp = this.add.graphics();
        gp.fillStyle(0xffffff);
        gp.fillCircle(8, 8, 8);
        gp.generateTexture('particle', 16, 16);
        gp.clear();
    }

    create() {
        // Space Background
        let bg = this.add.graphics();
        bg.fillStyle(0x050a14, 1);
        bg.fillRect(0, 0, 1280, 720);
        
        // Stars
        bg.fillStyle(0xffffff, 0.8);
        for(let i=0; i<200; i++) {
            bg.fillCircle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 500), Phaser.Math.FloatBetween(0.5, 2));
        }

        // Earth
        bg.fillStyle(0x3388ff, 1);
        bg.fillCircle(900, 150, 60);
        bg.fillStyle(0xdddddd, 0.8);
        bg.fillCircle(880, 130, 20); 
        bg.fillCircle(920, 160, 15); 
        this.add.pointlight(900, 150, 0x3388ff, 150, 0.5, 0.05);

        // Moon Surface Base (Curved Horizon)
        bg.fillStyle(0x6b7280, 1);
        bg.beginPath();
        bg.moveTo(0, 620);
        for(let x=0; x<=1280; x+=20) {
            bg.lineTo(x, 620 + Math.sin(x/100)*20);
        }
        bg.lineTo(1280, 720);
        bg.lineTo(0, 720);
        bg.fillPath();

        // Background Craters (Görseldeki gibi dev krater izleri)
        bg.fillStyle(0x4b5563, 1);
        bg.fillEllipse(300, 650, 250, 40);
        bg.fillEllipse(900, 630, 180, 30);
        bg.fillEllipse(1100, 670, 200, 50);
        bg.fillEllipse(150, 680, 150, 35);
        
        // Darker inner craters
        bg.fillStyle(0x374151, 1);
        bg.fillEllipse(300, 650, 230, 30);
        bg.fillEllipse(900, 630, 160, 20);

        this.groundGroup = this.physics.add.staticGroup();
        
        // İniş Platformları Tam Olarak Görseldeki (Sağ veya Sol) Konumlarda Doğuyor
        let padX = this.rocketType === 'vostok' ? 950 : 350; 
        let padColor = this.rocketType === 'vostok' ? 0xff8800 : 0x00ffcc;
        let padW = 220;

        // Kare neon platform (Görseldeki gibi kare ışıklı zemin)
        bg.lineStyle(3, padColor, 0.8);
        bg.strokeRect(padX - padW/2, 650, padW, 10);
        
        for(let lx = padX - padW/2 + 20; lx < padX + padW/2; lx += 40) {
            bg.fillStyle(padColor, 1);
            bg.fillCircle(lx, 655, 4);
            this.add.pointlight(lx, 655, padColor, 40, 0.5, 0.05); // Yerdeki neon nokta ışıkları
        }
        
        let rect = this.add.rectangle(padX, 655, padW, 10);
        this.groundGroup.add(rect);
        rect.isSafe = true;

        let floor = this.add.rectangle(640, 710, 1280, 20);
        this.groundGroup.add(floor);
        floor.isSafe = false;

        let startX = padX;
        this.rocket = this.physics.add.sprite(startX, 100, this.rocketType);
        this.rocket.setOrigin(0.5, 0.5);
        this.rocket.setScale(0.7); // 200x300 boyutundaki SVG'yi ekrana sığdırmak için küçült
        this.rocket.setCollideWorldBounds(true);
        this.rocket.setDrag(0.98); 
        this.rocket.setMaxVelocity(300, 300);

        // Görseldeki gibi Ateş (Orange vs Blue)
        let exhaustColor = this.rocketType === 'vostok' ? [0xff4400, 0xffaa00, 0xffff00] : [0x00e5ff, 0x0055ff, 0x0000ff];
        this.flameEmitter = this.add.particles(0, 0, 'particle', {
            speed: { min: 150, max: 350 },
            angle: { min: 85, max: 95 },
            scale: { start: 1.2, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: exhaustColor, 
            blendMode: 'ADD',
            lifespan: 500,
            emitting: false
        });

        // Görseldeki gibi Ay Tozu Efekti (Alçaldıkça yerden kalkan tozlar)
        this.dustEmitter = this.add.particles(0, 0, 'particle', {
            speed: { min: 50, max: 300 },
            angle: { min: 250, max: 290 },
            scale: { start: 1, end: 4 },
            alpha: { start: 0.3, end: 0 },
            tint: 0xcccccc,
            blendMode: 'NORMAL',
            lifespan: 1200,
            emitting: false
        });

        this.physics.add.collider(this.rocket, this.groundGroup, this.handleLanding, null, this);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyH = this.input.keyboard.addKey('H');

        this.statusText = this.add.text(640, 250, '', {
            fontFamily: 'Orbitron', fontSize: '56px', fill: '#ffffff', fontStyle: 'bold', align: 'center',
            stroke: '#000000', strokeThickness: 8, shadow: { blur: 10, color: '#000', fill: true }
        }).setOrigin(0.5).setDepth(20);

        // Hangi aşamadaysak o aşamanın HUD'ı görünsün
        if (this.rocketType === 'vostok') {
            document.getElementById('phase1-hud').style.display = 'block';
            document.getElementById('phase2-hud').style.display = 'none';
        } else {
            document.getElementById('phase1-hud').style.display = 'none';
            document.getElementById('phase2-hud').style.display = 'block';
        }
    }

    update() {
        if (this.isGameOver) return;

        if (!this.rocket.body.touching.down) {
            this.rocket.lastVelocityY = this.rocket.body.velocity.y;
        }

        let hasFuel = this.fuel > 0;
        
        if (this.rocketType === 'nola' && Phaser.Input.Keyboard.JustDown(this.keyH) && hasFuel) {
            this.hoverMode = !this.hoverMode;
            if(this.hoverMode) {
                this.rocket.body.setAllowGravity(false);
                this.rocket.setVelocityY(0);
            } else {
                this.rocket.body.setAllowGravity(true);
            }
        }

        if (this.hoverMode && !hasFuel) {
            this.hoverMode = false;
            this.rocket.body.setAllowGravity(true);
        }

        if (this.cursors.left.isDown && hasFuel) {
            this.rocket.setAngularVelocity(-80);
        } else if (this.cursors.right.isDown && hasFuel) {
            this.rocket.setAngularVelocity(80);
        } else {
            this.rocket.setAngularVelocity(0); 
        }

        if (this.cursors.up.isDown && hasFuel) {
            let thrustPower = 600; 
            let rad = this.rocket.rotation - Math.PI/2;
            
            this.rocket.setAccelerationX(Math.cos(rad) * thrustPower);
            this.rocket.setAccelerationY(Math.sin(rad) * thrustPower);
            
            this.flameEmitter.emitting = true;
            this.fuel -= 0.08; 

            // Zemine yaklaşınca Ay tozu kalksın
            if (this.rocket.y > 450) {
                this.dustEmitter.setPosition(this.rocket.x, 650);
                this.dustEmitter.emitting = true;
            } else {
                this.dustEmitter.emitting = false;
            }
        } else {
            this.rocket.setAcceleration(0, 0);
            this.flameEmitter.emitting = false;
            this.dustEmitter.emitting = false;
        }

        if (this.hoverMode && hasFuel) {
            this.fuel -= 0.02; 
        }

        if (this.fuel < 0) this.fuel = 0;
        
        // DOM Üzerinden HUD Senkronizasyonu
        let p = this.rocketType === 'vostok' ? 'p1' : 'p2';
        document.getElementById(`${p}-fuel-text`).innerText = Math.ceil(this.fuel) + '%';
        document.getElementById(`${p}-fuel-fill`).style.height = this.fuel + '%';
        
        let vspeed = Math.floor(this.rocket.body.velocity.y);
        document.getElementById(`${p}-vspeed`).innerText = vspeed + ' m/s';
        
        let alt = Math.max(0, Math.floor(650 - this.rocket.y - (this.rocket.displayHeight*0.7/2)));
        document.getElementById(`${p}-alt`).innerText = alt + 'm';

        if (this.rocketType === 'nola') {
            document.getElementById('hover-status').style.display = this.hoverMode ? 'block' : 'none';
        }

        if(this.fuel === 0) {
            this.flameEmitter.emitting = false; 
            this.dustEmitter.emitting = false;
        }

        let rHeight = (this.rocket.displayHeight*0.7) / 2;
        let radExhaust = this.rocket.rotation + Math.PI/2;
        let exX = this.rocket.x + Math.cos(radExhaust) * rHeight;
        let exY = this.rocket.y + Math.sin(radExhaust) * rHeight;

        this.flameEmitter.setPosition(exX, exY);
        this.flameEmitter.setAngle({ min: 80 + this.rocket.angle, max: 100 + this.rocket.angle });
    }

    handleLanding(rocketObj, groundObj) {
        if (this.isGameOver) return;
        
        this.isGameOver = true;
        this.physics.pause(); 
        this.flameEmitter.emitting = false;
        this.dustEmitter.emitting = false;
        this.rocket.setAcceleration(0, 0);

        let vSpeed = rocketObj.lastVelocityY || 0;
        let landAngle = Math.abs(rocketObj.angle);
        let speedLimit = this.rocketType === 'vostok' ? 150 : 300;

        let isSuccess = false;

        if (groundObj.isSafe && vSpeed < speedLimit && landAngle < 25) {
            isSuccess = true;
        }

        if (isSuccess) {
            if (this.rocketType === 'vostok') {
                this.statusText.setText('PHASE 1 COMPLETE\n(Initiating Phase 2...)');
                this.statusText.setColor('#ff8800');
                
                setTimeout(() => {
                    this.scene.restart({ rocketType: 'nola' });
                }, 3000);
            } else {
                this.statusText.setText('ALL PHASES COMPLETE\nMISSION SUCCESS!');
                this.statusText.setColor('#00e5ff');

                setTimeout(() => {
                    document.getElementById('ui-layer').style.display = 'flex';
                    document.getElementById('phase2-hud').style.display = 'none';
                }, 4000);
            }
        } else {
            this.statusText.setText('MISSION FAILED\nRocket Destroyed!');
            this.statusText.setColor('#ff3333');
            
            this.rocket.setVisible(false); 
            
            let explosion = this.add.particles(rocketObj.x, rocketObj.y, 'particle', {
                speed: { min: 100, max: 500 },
                angle: { min: 0, max: 360 }, 
                scale: { start: 2, end: 0 },
                alpha: { start: 1, end: 0 },
                tint: [0xff0000, 0xff5500, 0xffff00], 
                blendMode: 'ADD',
                lifespan: 1500,
                quantity: 150, 
                emitting: false
            });
            explosion.explode(); 
            this.cameras.main.shake(500, 0.02);

            setTimeout(() => {
                this.scene.restart({ rocketType: this.rocketType });
            }, 3000);
        }
    }
}
