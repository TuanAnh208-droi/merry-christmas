// --- CẤU HÌNH MẬT KHẨU & DANH SÁCH ẢNH ---
const CORRECT_PASS = "2804";

// Thay các link sau bằng tên file ảnh trong thư mục nếu bạn thêm ảnh mới (vd: "anh2.jpg")
const PHOTOS = [
  "anh1.jpg",
  "anh2.jpg",
  "anh3.jpg"
];

let currentInput = "";
let currentPhotoIndex = 0;

// --- XỬ LÝ KHÓA MẬT MÃ ---
function pressKey(num) {
  if (currentInput.length < 4) {
    currentInput += num;
    document.getElementById("pass-text").textContent = currentInput;
  }
}

function clearPass() {
  currentInput = "";
  document.getElementById("pass-text").textContent = "";
}

function checkPass() {
  if (currentInput === CORRECT_PASS) {
    document.getElementById("lock-screen").classList.remove("active");
    document.getElementById("main-screen").classList.add("active");
    init3DScene();
    startBubbleMessages();
  } else {
    alert("Sai mật khẩu rồi! Thử lại nhé.");
    clearPass();
  }
}

// --- POPUP THƯ & ẢNH ---
function openLetter() {
  document.getElementById("letter-modal").classList.add("show");
}

function openGallery() {
  updateGalleryImage();
  document.getElementById("gallery-modal").classList.add("show");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("show");
}

function changePhoto(step) {
  currentPhotoIndex = (currentPhotoIndex + step + PHOTOS.length) % PHOTOS.length;
  updateGalleryImage();
}

function updateGalleryImage() {
  document.getElementById("gallery-img").src = PHOTOS[currentPhotoIndex];
  document.getElementById("photo-counter").textContent = `Ảnh ${currentPhotoIndex + 1} / ${PHOTOS.length}`;
}

// --- LỜI THOẠI NGƯỜI TUYẾT ---
const messages = [
  "Chào bạn! Kéo chuột để xoay cây thông nhé ❄️",
  "Có một lá thư gửi bạn đó 💌",
  "Bấm 'Xem Ảnh' để xem kỷ niệm nhé 🖼️",
  "Giáng sinh an lành và hạnh phúc nha! 🎄"
];
let msgIndex = 0;

function startBubbleMessages() {
  const bubble = document.getElementById("snowman-bubble");
  setInterval(() => {
    msgIndex = (msgIndex + 1) % messages.length;
    bubble.textContent = messages[msgIndex];
  }, 4000);
}

// --- KHỞI TẠO CẢNH 3D BẰNG THREE.JS ---
let sceneInitialized = false;

function init3DScene() {
  if (sceneInitialized) return;
  sceneInitialized = true;

  const container = document.getElementById("canvas-container");
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x091529, 0.035);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 3.8, 11);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.minDistance = 5;
  controls.maxDistance = 18;
  controls.target.set(0, 2.2, 0);

  // Ánh sáng
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambientLight);

  const moonLight = new THREE.DirectionalLight(0xdceeff, 1.2);
  moonLight.position.set(8, 12, -6);
  scene.add(moonLight);

  const treeGlow = new THREE.PointLight(0xffcc66, 1.5, 12);
  treeGlow.position.set(0, 3.5, 2);
  scene.add(treeGlow);

  // Mặt đất tuyết
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(28, 64),
    new THREE.MeshStandardMaterial({ color: 0xf0f6ff, roughness: 0.9 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Mặt trăng
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff5cc })
  );
  moon.position.set(-7, 7, -14);
  scene.add(moon);

  // Cây thông 3D nhiều tầng
  const treeGroup = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.45, 1.2, 16),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21 })
  );
  trunk.position.y = 0.6;
  treeGroup.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x0f5f35, roughness: 0.7 });
  const levels = [
    { r: 2.3, h: 2.0, y: 2.0 },
    { r: 1.8, h: 1.8, y: 3.1 },
    { r: 1.3, h: 1.5, y: 4.1 },
    { r: 0.8, h: 1.2, y: 4.9 }
  ];
  levels.forEach(l => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(l.r, l.h, 24), leafMat);
    cone.position.y = l.y;
    treeGroup.add(cone);
  });

  // Ngôi sao trên đỉnh
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.4, 0),
    new THREE.MeshBasicMaterial({ color: 0xffd700 })
  );
  star.position.y = 5.75;
  treeGroup.add(star);

  // Quả châu & đèn nhấp nháy trên cây
  const bulbColors = [0xff4d4d, 0xffd700, 0x4da6ff, 0xff80df, 0xffffff];
  const bulbs = [];
  for (let i = 0; i < 42; i++) {
    const level = levels[Math.floor(Math.random() * levels.length)];
    const angle = Math.random() * Math.PI * 2;
    const hOffset = (Math.random() - 0.5) * (level.h * 0.75);
    const radius = ((level.h / 2 - hOffset) / level.h) * level.r * 0.95;

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 12, 12),
      new THREE.MeshBasicMaterial({ color: bulbColors[i % bulbColors.length] })
    );
    bulb.position.set(
      Math.cos(angle) * radius,
      level.y + hOffset,
      Math.sin(angle) * radius
    );
    bulb.userData = { speed: 1.5 + Math.random() * 2, phase: Math.random() * Math.PI * 2 };
    treeGroup.add(bulb);
    bulbs.push(bulb);
  }
  scene.add(treeGroup);

  // Hộp quà dưới gốc cây
  const giftSpecs = [
    { x: -1.6, z: 1.2, s: 0.75, c: 0xd63031 },
    { x: 1.5, z: 1.0, s: 0.65, c: 0xfdcb6e },
    { x: -0.4, z: 1.8, s: 0.55, c: 0x0984e3 },
    { x: 1.0, z: -1.3, s: 0.7, c: 0xe84393 }
  ];
  giftSpecs.forEach(g => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(g.s, g.s, g.s),
      new THREE.MeshStandardMaterial({ color: g.c })
    );
    box.position.set(g.x, g.s / 2, g.z);
    box.rotation.y = Math.random() * 0.5;
    scene.add(box);
  });

  // Người tuyết bên cạnh
  const snowman = new THREE.Group();
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.65, 24, 24), snowMat);
  body.position.y = 0.6;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 24), snowMat);
  head.position.y = 1.45;
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.35, 12),
    new THREE.MeshStandardMaterial({ color: 0xff7f00 })
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.45, 0.45);
  const scarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.09, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0xd63031 })
  );
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.12;
  snowman.add(body, head, nose, scarf);
  snowman.position.set(3.2, 0, 1.2);
  snowman.rotation.y = -0.4;
  scene.add(snowman);

  // Tuyết rơi 3D
  const snowCount = 700;
  const snowGeo = new THREE.BufferGeometry();
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 30;
    snowPos[i * 3 + 1] = Math.random() * 16;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 30;
  }
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
  const snowParticles = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.85 })
  );
  scene.add(snowParticles);

  // Vòng lặp hoạt ảnh
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    star.rotation.y = t * 1.2;
    bulbs.forEach(b => {
      const s = 0.8 + Math.sin(t * b.userData.speed + b.userData.phase) * 0.35;
      b.scale.set(s, s, s);
    });

    const positions = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      positions[i * 3 + 1] -= 0.03;
      if (positions[i * 3 + 1] < 0) positions[i * 3 + 1] = 16;
    }
    snowGeo.attributes.position.needsUpdate = true;

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
} 