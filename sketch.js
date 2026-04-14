let nodes = [];
let vinePoints = [];

function setup() {
  let canvas = createCanvas(400, windowHeight);
  canvas.parent('canvas-container');

  // 初始化週次節點 (Class 物件)
  // 參數：週次、Y座標比例 (0~1)、對應網址
  nodes.push(new WeekNode("第一週", 0.8, "https://yiwei1414.github.io/20260303/", color(255, 0, 255))); // 霓虹桃紅
  nodes.push(new WeekNode("第二週", 0.5, "https://yiwei1414.github.io/20260324/", color(0, 255, 255)));   // 霓虹青色
  
  // 預先計算藤蔓路徑 (Vertex & For)
  calculateVine();
}

function draw() {
  background(26, 26, 26);

  // 1. 繪製生長脈絡 (藤蔓)
  drawVine();

  // 2. 更新與顯示所有節點
  for (let node of nodes) {
    node.update();
    node.display();
  }
}

function calculateVine() {
  vinePoints = [];
  // 利用 For 迴圈與噪律 (Noise) 產生自然的曲線
  for (let y = height + 50; y > -50; y -= 5) {
    let xOffset = map(noise(y * 0.005, frameCount * 0.01), 0, 1, -50, 50);
    vinePoints.push({ x: width / 2 + xOffset, y: y });
  }
}

function drawVine() {
  noFill();
  stroke(46, 139, 87, 180); // 深海草綠
  strokeWeight(12);         // 增加粗細，更像海草
  
  beginShape();
  // Vertex & For 的結合應用
  for (let i = 0; i < vinePoints.length; i++) {
    // 讓藤蔓隨時間輕微擺動
    let xMoving = vinePoints[i].x + sin(frameCount * 0.02 + i * 0.1) * 5;
    vertex(xMoving, vinePoints[i].y);
  }
  endShape();
}

class WeekNode {
  constructor(label, yPercent, url, clr) {
    this.label = label;
    this.y = height * yPercent;
    this.url = url;
    this.baseSize = 20;
    this.currentSize = 20;
    this.targetSize = 20;
    this.isHovered = false;
    this.nodeColor = clr; // 霓虹花朵顏色
    this.bloomAngle = 0; // 用於開花動畫
  }

  update() {
    // 取得當前藤蔓在該高度的 X 座標
    this.x = width / 2 + sin(frameCount * 0.02 + (this.y * 0.1) * 0.1) * 5;
    
    // 滑鼠懸停偵測
    let d = dist(mouseX, mouseY, this.x, this.y);
    if (d < this.baseSize) {
      this.isHovered = true;
      this.targetSize = 35; // 放大效果
      this.bloomAngle = lerp(this.bloomAngle, PI/4, 0.1);
    } else {
      this.isHovered = false;
      this.targetSize = 20;
      this.bloomAngle = lerp(this.bloomAngle, 0, 0.1);
    }
    this.currentSize = lerp(this.currentSize, this.targetSize, 0.2);
  }

  display() {
    push();
    translate(this.x, this.y);
    
    // 設定霓虹發光效果
    drawingContext.shadowBlur = this.isHovered ? 25 : 10;
    drawingContext.shadowColor = this.nodeColor;
    
    // 繪製花瓣
    fill(this.nodeColor);
    noStroke();
    for (let i = 0; i < 6; i++) {
      push();
      rotate(TWO_PI / 6 * i + frameCount * 0.01);
      // 花瓣會隨 bloomAngle 開合
      ellipse(this.currentSize * 0.6 + this.bloomAngle * 10, 0, this.currentSize, this.currentSize * 0.4);
      pop();
    }

    // 繪製花蕊
    drawingContext.shadowBlur = 15;
    fill(255, 255, 200); // 亮黃色核心
    circle(0, 0, this.currentSize * 0.6);
    
    // 重設陰影避免影響文字
    drawingContext.shadowBlur = 0;
    
    // 文字標籤
    textAlign(CENTER);
    fill(255);
    noStroke();
    textSize(16);
    text(this.label, 0, 35);
    pop();
  }

  clicked() {
    let d = dist(mouseX, mouseY, this.x, this.y);
    if (d < this.baseSize + 10) {
      // Iframe 整合：更換 iframe 內容
      let iframe = select('#showcase-frame');
      iframe.attribute('src', this.url);
      
      // 更新上方標題
      let title = select('#week-title');
      title.html("正在展示：" + this.label);
    }
  }
}

function mousePressed() {
  for (let node of nodes) {
    node.clicked();
  }
}

function windowResized() {
  resizeCanvas(400, windowHeight);
}