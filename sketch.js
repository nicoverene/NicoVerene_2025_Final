function setup() {
  createCanvas(windowWidth, windowHeight);
}

function draw() {
  background(220);
}

let strokes = [];
let currentStroke = null;
let g;
let slices = 8;
let noiseBase = Math.random() * 1000;

class Stroke {
  constructor(col) {
    this.points = [];
    this.col = col;
  }
  add(x, y) {
    this.points.push({ x, y, t: millis() * 0.001 });
  }
}

class Brush {
  constructor() {
    this.baseSize = 18;
  }

  drawStroke(stroke) {
    if (!stroke.points.length) return;
    noStroke();
    for (let i = 1; i < stroke.points.length; i++) {
      let p0 = stroke.points[i - 1];
      let p1 = stroke.points[i];

      let steps = 4;
      for (let s = 0; s <= steps; s++) {
        let t = s / steps;
        let x = lerp(p0.x, p1.x, t);
        let y = lerp(p0.y, p1.y, t);

        let n = noise(
          (x + noiseBase) * 0.005,
          (y + noiseBase) * 0.005,
          (p1.t + t) * 0.2
        );
        let jitter = map(n, 0, 1, -12, 12);
        let size = this.baseSize * map(noiseBase * 0.001 + n, 0, 1, 0.4, 1.4);

        let c = color(stroke.col);
        c.setAlpha(180 * (0.6 + n * 0.8));

        mirrorDraw(x + jitter, y + jitter, (mx, my) => {
          fill(c);
          ellipse(mx, my, size, size * (0.6 + n * 0.8));
        });
      }
    }
  }
}

let brush = new Brush();

function mirrorDraw(x, y, drawFn) {
  let cx = width / 2;
  let cy = height / 2;
  let dx = x - cx;
  let dy = y - cy;
  let baseAngle = TWO_PI / slices;

  for (let i = 0; i < slices; i++) {
    push();
    translate(cx, cy);
    rotate(i * baseAngle);

    if (i % 2 === 1) scale(1, -1);
    drawFn(dx, dy);
    pop();
  }
}

function mousePressed() {
  let hueNoise = noise(mouseX * 0.01, mouseY * 0.01, noiseBase * 0.01);
  let col = color(lerp(180, 360, hueNoise), 200, 220);
  colorMode(HSB, 360, 255, 255, 255);
  currentStroke = new Stroke(col);
  currentStroke.add(mouseX, mouseY);
  strokes.push(currentStroke);
}

function mouseDragged() {
  if (currentStroke) {
    currentStroke.add(mouseX, mouseY);
  }
}

function mouseReleased() {
  currentStroke = null;
}

function keyPressed() {
  if (key === 'c' || key === 'C') {
    strokes = [];
  }
  if (key === '+') slices = min(24, slices + 1);
  if (key === '-') slices = max(2, slices - 1);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  noiseBase = Math.random() * 1000;
}

function draw() {
  background(20, 24, 30);

  push();
  noStroke();
  for (let i = 0; i < 8; i++) {
    fill(0, map(i, 0, 7, 4, 12));
    ellipse(
      width / 2,
      height / 2,
      width * (0.6 + i * 0.08),
      height * (0.6 + i * 0.08)
    );
  }
  pop();

  for (let i = 0; i < strokes.length; i++) {
    noiseSeed(noiseBase + i * 10);
    brush.drawStroke(strokes[i]);
  }

  noiseBase += 0.0005;
}

