/* global THREE */
import { state } from '../state.js';

const container = document.getElementById('canvas-container');

export const scene = new THREE.Scene();
scene.background = new THREE.Color('#090d16');
scene.fog = new THREE.FogExp2('#090d16', 0.016);

export const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 120);
export const defaultCamPos = new THREE.Vector3(0, 16.5, 11.5);
camera.position.copy(defaultCamPos);
camera.lookAt(0, 0, 0.5);

export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

// Iluminação da mesa
const ambientLight = new THREE.AmbientLight('#cbd5e1', 0.65);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight('#fffbeb', 1.25);
mainLight.position.set(7, 19, 8);
mainLight.castShadow = true;
mainLight.shadow.mapSize.width = 2048;
mainLight.shadow.mapSize.height = 2048;
mainLight.shadow.camera.near = 2;
mainLight.shadow.camera.far = 42;
const dShadow = 11;
mainLight.shadow.camera.left = -dShadow;
mainLight.shadow.camera.right = dShadow;
mainLight.shadow.camera.top = dShadow;
mainLight.shadow.camera.bottom = -dShadow;
mainLight.shadow.bias = -0.0005;
scene.add(mainLight);

const rimLight = new THREE.PointLight('#60a5fa', 0.7, 35);
rimLight.position.set(-9, 9, -8);
scene.add(rimLight);

const warmFillLight = new THREE.PointLight('#f59e0b', 0.45, 30);
warmFillLight.position.set(9, 7, 7);
scene.add(warmFillLight);

// Controles de câmera orbital
let isDraggingCam = false;
let prevPointer = { x: 0, y: 0 };
const activePointers = new Map();
let pinchDistance = 0;
export const spherical = new THREE.Spherical().setFromVector3(defaultCamPos);

/** Ajusta o FOV e distância da câmera automaticamente para telas mobile ou desktop */
export function updateCameraFraming(resetPosition = false) {
  const aspect = window.innerWidth / window.innerHeight;
  camera.aspect = aspect;

  if (aspect < 0.72) {
    camera.fov = 56;
    defaultCamPos.set(0, 21.5, 12.5);
  } else if (aspect < 1.0) {
    camera.fov = 50;
    defaultCamPos.set(0, 19.0, 12.0);
  } else {
    camera.fov = 44;
    defaultCamPos.set(0, 15.8, 11.0);
  }

  if (resetPosition) {
    camera.position.copy(defaultCamPos);
    camera.lookAt(0, 0, 0.4);
  }
  camera.updateProjectionMatrix();
}

export function updateCameraFromSpherical() {
  spherical.phi = Math.max(0.18, Math.min(Math.PI / 2.25, spherical.phi));
  spherical.radius = Math.max(10, Math.min(28, spherical.radius));
  camera.position.setFromSpherical(spherical);
  camera.lookAt(0, 0, 0.4);
}

export function resetCamera() {
  updateCameraFraming(true);
  spherical.setFromVector3(defaultCamPos);
  updateCameraFromSpherical();
}

export function setupCameraControls() {
  const pointerDistance = () => {
    const pts = [...activePointers.values()];
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  };

  renderer.domElement.addEventListener('pointerdown', e => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    prevPointer = { x: e.clientX, y: e.clientY };
    isDraggingCam = activePointers.size === 1;
    pinchDistance = activePointers.size === 2 ? pointerDistance() : 0;
  });

  const endPointer = e => {
    activePointers.delete(e.pointerId);
    isDraggingCam = activePointers.size === 1;
    if (activePointers.size === 1) {
      const only = [...activePointers.values()][0];
      prevPointer = { x: only.x, y: only.y };
      pinchDistance = 0;
    } else if (activePointers.size === 0) {
      isDraggingCam = false;
      pinchDistance = 0;
    }
  };
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  window.addEventListener('pointermove', e => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (state.activeTab !== 'table') return;

    if (activePointers.size >= 2) {
      // Gesto de pinça (toque): dois dedos aproximam/afastam para dar zoom
      const distance = pointerDistance();
      if (pinchDistance > 0) {
        spherical.radius += (pinchDistance - distance) * 0.035;
        updateCameraFromSpherical();
      }
      pinchDistance = distance;
      return;
    }

    if (!isDraggingCam) return;
    const dx = e.clientX - prevPointer.x;
    const dy = e.clientY - prevPointer.y;
    prevPointer = { x: e.clientX, y: e.clientY };

    spherical.theta -= dx * 0.0065;
    spherical.phi -= dy * 0.0065;
    updateCameraFromSpherical();
  });

  renderer.domElement.addEventListener('wheel', e => {
    if (state.activeTab !== 'table') return;
    spherical.radius += e.deltaY * 0.01;
    updateCameraFromSpherical();
  }, { passive: true });

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    updateCameraFraming(false);
  });
}
