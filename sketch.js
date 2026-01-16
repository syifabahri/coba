let video;
let facemesh;
let predictions = [];

let hp1, hp2;
let selectedModel = 1;

let objects = [];
let time = 0;

let tapSound;
let btnA, btnB;

let headX = 0;
let headY = 0;
let headScale = 1;
let headRotation = 0;
let faceDetected = false;

function preload() {
  hp1 = loadModel('headphones.obj', true);
  hp2 = loadModel('Headphones_01.obj', true);
  tapSound = loadSound('tap.mp3');
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);

  video = createCapture({
    video: { facingMode: "user" }
  });
  video.size(640, 480);
  video.hide();

  // ===== FACE MESH INIT (FIXED API) =====
  ml5.faceMesh(video).then(model => {
    facemesh = model;
    facemesh.on("predict", results => {
      predictions = results;
    });
    console.log("FaceMesh ready");
  });

  let ui = select('#ui');

  btnA = createButton("🎧 Headphone A")
    .parent(ui)
    .mousePressed(() => {
      selectedModel = 1;
      setActive(btnA);
      playUISound();
    });

  btnB = createButton("🎧 Headphone B")
    .parent(ui)
    .mousePressed(() => {
      selectedModel = 2;
      setActive(btnB);
      playUISound();
    });

  setActive(btnA);

  createButton("🧹 Clear")
    .parent(ui)
    .mousePressed(() => {
      objects = [];
      playUISound();
    });
}

function setActive(btn) {
  btnA.removeClass('active');
  btnB.removeClass('active');
  btn.addClass('active');
}

function playUISound() {
  if (tapSound.isLoaded()) {
    tapSound.setVolume(0.35);
    tapSound.play();
  }
}

function draw() {
  background(0);

  // ===== VIDEO MIRROR =====
  push();
  resetMatrix();
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0, width, height);
  pop();

  time += 0.05;

  ambientLight(120);
  directionalLight(255, 255, 255, 0, 0, -1);

  // ===== FACE TRACKING =====
  if (predictions.length > 0) {
    faceDetected = true;

    let keypoints = predictions[0].scaledMesh;

    let left = keypoints[234];
    let right = keypoints[454];
    let top = keypoints[10];

    let cx = (left[0] + right[0]) / 2;
    let cy = top[1];

    headX = map(cx, 0, video.width, width / 2, -width / 2);
    headY = map(cy, 0, video.height, -height / 2, height / 2);

    let d = dist(left[0], left[1], right[0], right[1]);
    headScale = map(d, 150, 350, 0.5, 1.4, true);

    headRotation = atan2(
      right[1] - left[1],
      right[0] - left[0]
    );
  } else {
    faceDetected = false;
  }

  // ===== HEADPHONE NEMPEL DI ATAS KEPALA =====
  if (faceDetected) {
    push();
    translate(headX, headY - 70, -120);
    rotateZ(-headRotation);
    rotateX(PI);
    scale(headScale * 1.3);

    shininess(120);

    if (selectedModel === 1) {
      specularMaterial(80, 160, 255);
      model(hp1);
    } else {
      specularMaterial(255, 120, 120);
      model(hp2);
    }

    pop();
  }

  // ===== OBJEK TAP =====
  for (let i = 0; i < objects.length; i++) {
    let o = objects[i];

    push();
    translate(
      o.x,
      o.y + sin(time + i) * 6,
      o.z
    );

    rotateX(PI);
    rotateY(time + i);
    scale(0.6);

    shininess(120);

    if (o.type === 1) {
      specularMaterial(80, 160, 255);
      model(hp1);
    } else {
      specularMaterial(255, 120, 120);
      model(hp2);
    }

    pop();
  }
}

function touchStarted(event) {
  if (event.target.closest('#ui')) return true;

  objects.push({
    type: selectedModel,
    x: mouseX - width / 2,
    y: mouseY - height / 2,
    z: 0
  });

  playUISound();
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
