// ----- Three.js 3D AI background: neural globe + pulsing network + knot + stars -----
const canvas = document.querySelector("#bg");
const isMobile = window.innerWidth < 720;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 38);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const VIOLET = 0xa78bfa;
const CYAN = 0x22d3ee;

// Group that holds the whole AI "brain" so it can rotate together
const brain = new THREE.Group();
scene.add(brain);

// 1. Neural globe: points spread evenly over a sphere
const NODE_COUNT = isMobile ? 160 : 260;
const RADIUS = 11;
const nodes = [];
const nodePositions = new Float32Array(NODE_COUNT * 3);
const golden = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < NODE_COUNT; i++) {
    const y = 1 - (i / (NODE_COUNT - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const jitter = 1 + (Math.random() - 0.5) * 0.12;
    const v = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(RADIUS * jitter);
    nodes.push(v);
    nodePositions.set([v.x, v.y, v.z], i * 3);
}
const nodeGeometry = new THREE.BufferGeometry();
nodeGeometry.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
const nodeMaterial = new THREE.PointsMaterial({
    color: CYAN, size: 0.55, sizeAttenuation: true, transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false
});
brain.add(new THREE.Points(nodeGeometry, nodeMaterial));

// 2. Neural network lines between nearby nodes
const edges = [];
const MAX_DIST = RADIUS * 0.42;
for (let i = 0; i < NODE_COUNT; i++) {
    for (let j = i + 1; j < NODE_COUNT; j++) {
        if (nodes[i].distanceTo(nodes[j]) < MAX_DIST) edges.push([i, j]);
    }
}
const linePositions = new Float32Array(edges.length * 6);
edges.forEach(([a, b], k) => {
    linePositions.set([nodes[a].x, nodes[a].y, nodes[a].z, nodes[b].x, nodes[b].y, nodes[b].z], k * 6);
});
const lineGeometry = new THREE.BufferGeometry();
lineGeometry.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
const lineMaterial = new THREE.LineBasicMaterial({
    color: VIOLET, transparent: true, opacity: 0.35,
    blending: THREE.AdditiveBlending, depthWrite: false
});
brain.add(new THREE.LineSegments(lineGeometry, lineMaterial));

// 3. Signals: bright dots travelling along the network, like data flowing through an AI
const SIGNAL_COUNT = isMobile ? 30 : 60;
const signals = [];
const signalPositions = new Float32Array(SIGNAL_COUNT * 3);
function newSignal(s) {
    s.edge = edges[Math.floor(Math.random() * edges.length)];
    s.t = 0;
    s.speed = 0.006 + Math.random() * 0.012;
    return s;
}
for (let i = 0; i < SIGNAL_COUNT; i++) {
    const s = newSignal({});
    s.t = Math.random();
    signals.push(s);
}
const signalGeometry = new THREE.BufferGeometry();
signalGeometry.setAttribute("position", new THREE.BufferAttribute(signalPositions, 3));
const signalMaterial = new THREE.PointsMaterial({
    color: 0xffffff, size: 0.9, sizeAttenuation: true, transparent: true, opacity: 1,
    blending: THREE.AdditiveBlending, depthWrite: false
});
brain.add(new THREE.Points(signalGeometry, signalMaterial));

// Soft glowing core in the middle of the brain
const core = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS * 0.55, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })
);
brain.add(core);

// 4. Bigger, brighter knot orbiting around the brain
const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(17, 0.35, 260, 12, 2, 3),
    new THREE.MeshBasicMaterial({ color: VIOLET, wireframe: true, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })
);
scene.add(knot);

// 5. Stars
const STAR_COUNT = isMobile ? 400 : 800;
const starPositions = new Float32Array(STAR_COUNT * 3);
for (let i = 0; i < STAR_COUNT * 3; i++) starPositions[i] = (Math.random() - 0.5) * 220;
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
    color: CYAN, size: 0.6, sizeAttenuation: true, transparent: true, opacity: 0.7
}));
scene.add(stars);

// Place the brain to the side on wide screens so it sits beside the text
function placeScene() {
    const wide = window.innerWidth > 900;
    brain.position.set(wide ? 6 : 0, wide ? 1 : 4, 0);
    knot.position.copy(brain.position);
}
placeScene();

// Mouse and scroll interaction
let mouseX = 0, mouseY = 0;
window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});

const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const speed = reduceMotion ? 0.2 : 1;
    const scroll = window.scrollY || 0;

    // Rotate the brain, tilt it with the mouse, and turn it as the page scrolls
    brain.rotation.y = t * 0.12 * speed + scroll * 0.0012;
    brain.rotation.x = Math.sin(t * 0.2) * 0.15 + mouseY * 0.25;
    brain.rotation.z = mouseX * 0.1;

    // Pulse: the network breathes
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.6);
    lineMaterial.opacity = 0.22 + pulse * 0.2;
    nodeMaterial.size = 0.45 + pulse * 0.2;
    core.scale.setScalar(1 + pulse * 0.08);
    core.material.opacity = 0.06 + pulse * 0.06;

    // Move signals along their edges
    for (let i = 0; i < SIGNAL_COUNT; i++) {
        const s = signals[i];
        s.t += s.speed * speed;
        if (s.t >= 1) newSignal(s);
        const a = nodes[s.edge[0]], b = nodes[s.edge[1]];
        signalPositions[i * 3] = a.x + (b.x - a.x) * s.t;
        signalPositions[i * 3 + 1] = a.y + (b.y - a.y) * s.t;
        signalPositions[i * 3 + 2] = a.z + (b.z - a.z) * s.t;
    }
    signalGeometry.attributes.position.needsUpdate = true;

    // Move the brain to a new spot as the visitor scrolls through the sections
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const prog = scroll / maxScroll;
    if (window.innerWidth > 900) {
        const tx = 6 + Math.sin(prog * Math.PI * 3) * 10;
        const ty = 1 + Math.cos(prog * Math.PI * 2) * 3;
        brain.position.x += (tx - brain.position.x) * 0.05;
        brain.position.y += (ty - brain.position.y) * 0.05;
        knot.position.copy(brain.position);
    }

    // Knot spins around the brain
    knot.rotation.x = t * 0.05 * speed;
    knot.rotation.y = t * 0.08 * speed + scroll * 0.0006;

    // Stars drift, and the camera follows the mouse a little
    stars.rotation.y = t * 0.01 * speed;
    camera.position.x += (mouseX * 2 - camera.position.x) * 0.03;
    camera.position.y += (-mouseY * 2 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
}
animate();

// Resize
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    placeScene();
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();
