let seaweeds = [];
let bubbles = [];
let puffers = [];
let clownfish = [];
let popSound;
let isSoundEnabled = false;
let iframe;
let toggleBtn;

const pufferColors = ['#f4d35e88', '#f9a62088', '#ffb38f88'];
const seaweedColors = ['#cdb4db88', '#ffc8dd88', '#ffafcc88', '#bde0fe88', '#a2d2ff88'];
const clownfishOrange = '#ff8c00aa';

function preload() {
  // 載入音效
  popSound = loadSound('pop.mp3');
}

function setup() {
  // 1. 建立畫布並設定 CSS，使其覆蓋全螢幕且「穿透」滑鼠事件
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.style('position', 'fixed');
  cnv.style('top', '0');
  cnv.style('left', '0');
  cnv.style('z-index', '2');
  cnv.style('pointer-events', 'none'); // 關鍵：讓滑鼠點擊穿透到下層網頁

  // 2. 建立 iframe 放入淡江教科系網站
  iframe = createElement('iframe');
  iframe.attribute('src', 'https://www.et.tku.edu.tw');
  iframe.style('position', 'fixed');
  iframe.style('top', '0');
  iframe.style('left', '0');
  iframe.style('width', '100%');
  iframe.style('height', '100%');
  iframe.style('border', 'none');
  iframe.style('z-index', '1'); // 放在畫布下面

  // 3. 建立一個按鈕來控制音效（因為畫布穿透了，需要獨立按鈕）
  toggleBtn = createButton('🔇 Sound: OFF (Click)');
  toggleBtn.position(10, 10);
  toggleBtn.style('z-index', '3'); // 放在最上層
  toggleBtn.mousePressed(toggleSound);

  // 初始化物件
  for (let i = 0; i < 70; i++) {
    let x = map(i, 0, 69, 0, width) + random(-30, 30);
    seaweeds.push(new Seaweed(x));
  }
  for (let i = 0; i < 8; i++) puffers.push(new PufferFish());
  for (let i = 0; i < 6; i++) clownfish.push(new Clownfish());
}

function draw() {
  // 清除背景並設定透明度 0.3
  clear(); 
  background(202, 240, 248, 76); // RGB(202,240,248) 是原本的粉藍色，76 是 30% 透明度
  
  blendMode(BLEND);

  // 繪製所有海洋生物
  for (let s of seaweeds) s.display();

  if (frameCount % 25 === 0) bubbles.push(new Bubble());
  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].update();
    bubbles[i].display();
    if (bubbles[i].isFinished) bubbles.splice(i, 1);
  }

  for (let p of puffers) { p.update(); p.display(); }
  for (let cf of clownfish) { cf.update(); cf.display(); }
}

function toggleSound() {
  if (getAudioContext().state !== 'running') {
    getAudioContext().resume();
  }
  isSoundEnabled = !isSoundEnabled;
  toggleBtn.html(isSoundEnabled ? "🔊 Sound: ON" : "🔇 Sound: OFF");
}

// --- 以下類別邏輯保持不變 ---

class Seaweed {
  constructor(x) {
    this.xPos = x; 
    this.baseH = random(height * 0.2, height * 0.45);
    this.thick = random(40, 50);
    this.clr = random(seaweedColors);
    this.speed = random(0.003, 0.006); 
    this.noiseOffset = random(1000);
    this.segments = 15; 
  }
  display() {
    stroke(this.clr);
    strokeWeight(this.thick);
    noFill();
    strokeCap(ROUND);
    beginShape();
    for (let i = -1; i <= this.segments + 1; i++) {
      let index = constrain(i, 0, this.segments);
      let y = map(index, 0, this.segments, height, height - this.baseH);
      let n = noise(this.noiseOffset + index * 0.2, frameCount * this.speed);
      let xOff = map(n, 0, 1, -map(index, 0, 15, 0, 100), map(index, 0, 15, 0, 100));
      curveVertex(this.xPos + xOff, y);
    }
    endShape();
  }
}

class Bubble {
  constructor() {
    this.x = random(width);
    this.y = height + 50;
    this.size = random(15, 30);
    this.speed = random(1, 3);
    this.burstY = random(height * 0.1, height * 0.7);
    this.popped = false;
    this.isFinished = false;
    this.popTimer = 10;
  }
  update() {
    if (!this.popped) {
      this.y -= this.speed;
      this.x += sin(frameCount * 0.05) * 0.5;
      if (this.y < this.burstY || this.y < -this.size) {
        this.popped = true;
        if (isSoundEnabled && popSound && popSound.isLoaded()) {
          popSound.rate(random(0.8, 1.2)); 
          popSound.play();
        }
      }
    } else {
      this.popTimer--;
      if (this.popTimer <= 0) this.isFinished = true;
    }
  }
  display() {
    noStroke();
    if (!this.popped) {
      fill(255, 127); 
      ellipse(this.x, this.y, this.size);
      fill(255, 204); 
      ellipse(this.x - this.size * 0.2, this.y - this.size * 0.2, this.size * 0.25);
    } else {
      fill(255, 150);
      for (let i = 0; i < 6; i++) {
        let angle = TWO_PI / 6 * i;
        let r = (10 - this.popTimer) * 3; 
        ellipse(this.x + cos(angle) * r, this.y + sin(angle) * r, 3);
      }
    }
  }
}

class PufferFish {
  constructor() {
    this.x = random(width);
    this.y = random(height * 0.2, height * 0.8);
    this.size = random(15, 30); 
    this.clr = random(pufferColors);
    this.velX = random(0.5, 1.5) * (random() > 0.5 ? 1 : -1); 
    this.noiseOff = random(1000);
  }
  update() {
    this.x += this.velX;
    this.y += (noise(this.noiseOff + frameCount * 0.01) - 0.5) * 2;
    if (this.x < this.size/2 || this.x > width - this.size/2) this.velX *= -1;
    this.y = constrain(this.y, height * 0.1, height * 0.9);
  }
  display() {
    push();
    translate(this.x, this.y);
    if (this.velX < 0) scale(-1, 1); 
    noStroke();
    fill(this.clr);
    ellipse(0, 0, this.size);
    fill(0, 50); 
    triangle(-this.size/2, 0, -this.size/2 - 5, -5, -this.size/2 - 5, 5);
    fill(255);
    ellipse(this.size * 0.2, -this.size * 0.1, this.size * 0.3);
    fill(0);
    ellipse(this.size * 0.2 + this.size * 0.03, -this.size * 0.1, this.size * 0.15);
    pop();
  }
}

class Clownfish {
  constructor() {
    this.x = random(width);
    this.y = random(height * 0.3, height * 0.7);
    this.w = random(30, 50); 
    this.h = this.w * 0.6;
    this.velX = random(1.5, 3) * (random() > 0.5 ? 1 : -1); 
    this.velY = random(-0.5, 0.5);
  }
  update() {
    this.x += this.velX;
    this.y += this.velY;
    if (this.x < this.w/2 || this.x > width - this.w/2) this.velX *= -1;
    if (this.y < height * 0.2 || this.y > height * 0.8) this.velY *= -1;
  }
  display() {
    push();
    translate(this.x, this.y);
    if (this.velX < 0) scale(-1, 1); 
    noStroke();
    fill(clownfishOrange);
    triangle(-this.w/2, 0, -this.w/2 - 12, -this.h/2, -this.w/2 - 12, this.h/2);
    ellipse(0, 0, this.w, this.h);
    fill(255, 200);
    rect(-this.w * 0.25, -this.h * 0.45, this.w * 0.12, this.h * 0.9, 2);
    rect(0, -this.h * 0.5, this.w * 0.15, this.h, 2);
    rect(this.w * 0.25, -this.h * 0.4, this.w * 0.1, this.h * 0.8, 2);
    fill(255);
    ellipse(this.w * 0.25, -this.h * 0.1, this.h * 0.4);
    fill(0);
    ellipse(this.w * 0.25 + this.h * 0.04, -this.h * 0.1, this.h * 0.2);
    pop();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  iframe.style('width', windowWidth + 'px');
  iframe.style('height', windowHeight + 'px');
}