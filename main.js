// ----- Three.js 3D background (dark tech / AI theme) -----
const canvas = document.querySelector("#bg");

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.set(0, 0, 35);

const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true
});
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xa78bfa, 1.4);
pointLight.position.set(15, 20, 25);
scene.add(pointLight);

const pointLight2 = new THREE.PointLight(0x22d3ee, 1.0);
pointLight2.position.set(-20, -15, 20);
scene.add(pointLight2);

// Torus knot
const torusGeometry = new THREE.TorusKnotGeometry(8, 1, 150, 16);
const torusMaterial = new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    metalness: 0.7,
    roughness: 0.25,
    wireframe: true
});
const torus = new THREE.Mesh(torusGeometry, torusMaterial);
scene.add(torus);

// Stars
const starGeometry = new THREE.BufferGeometry();
const starCount = 700;
const positions = new Float32Array(starCount * 3);

for (let i = 0; i < starCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 200;
}

starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const starMaterial = new THREE.PointsMaterial({
    size: 0.9,
    sizeAttenuation: true,
    color: 0x22d3ee,
    opacity: 0.8,
    transparent: true
});

const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    torus.rotation.x += 0.004;
    torus.rotation.y += 0.006;

    stars.rotation.y += 0.0008;

    renderer.render(scene, camera);
}
animate();

// Resize
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();
