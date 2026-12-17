/* global THREE, CANNON */
import { scene } from './scene.js';
import { world, boardPhysicsMat, wallPhysicsMat } from './physics.js';

const TRAY_WIDTH = 12.6;
const TRAY_DEPTH = 9.4;
let trayGroup = null;
let trayWallBodies = [];
let trayFloorBody = null;
let sharedFeltTexture = null;

/** Gera textura procedural de feltro com círculo arcano sutil */
function getFeltTexture() {
  if (sharedFeltTexture) return sharedFeltTexture;
  const feltCanvas = document.createElement('canvas');
  feltCanvas.width = 512;
  feltCanvas.height = 512;
  const fCtx = feltCanvas.getContext('2d');
  fCtx.fillStyle = '#0f2922';
  fCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    fCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    fCtx.fillRect(x, y, 2, 2);
  }
  fCtx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
  fCtx.lineWidth = 4;
  fCtx.beginPath();
  fCtx.arc(256, 256, 175, 0, Math.PI * 2);
  fCtx.stroke();
  fCtx.beginPath();
  fCtx.arc(256, 256, 130, 0, Math.PI * 2);
  fCtx.stroke();

  sharedFeltTexture = new THREE.CanvasTexture(feltCanvas);
  sharedFeltTexture.wrapS = THREE.RepeatWrapping;
  sharedFeltTexture.wrapT = THREE.RepeatWrapping;
  return sharedFeltTexture;
}

/**
 * Reconstrói a bandeja visual (Three.js) e suas paredes de colisão (Cannon.js)
 * no formato 'rectangular' ou 'octagonal'.
 */
export function buildDiceTray(shapeType = 'rectangular') {
  if (trayGroup) {
    scene.remove(trayGroup);
    trayGroup.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }
  trayWallBodies.forEach(b => world.removeBody(b));
  trayWallBodies = [];

  trayGroup = new THREE.Group();
  const feltTex = getFeltTexture();

  const floorMat = new THREE.MeshStandardMaterial({
    map: feltTex,
    roughness: 0.88,
    metalness: 0.05
  });

  const wallMat = new THREE.MeshStandardMaterial({
    color: '#29170e',
    roughness: 0.42,
    metalness: 0.18
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: '#d97706',
    roughness: 0.3,
    metalness: 0.78
  });

  const wallHeight = 1.6;
  const wallThick = 0.65;
  const physWallHeight = 14;

  if (shapeType === 'octagonal') {
    const octRadius = 6.2;
    const floorGeo = new THREE.CylinderGeometry(octRadius, octRadius, 0.4, 8);
    floorGeo.rotateY(Math.PI / 8);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.2;
    floorMesh.receiveShadow = true;
    trayGroup.add(floorMesh);

    const apothem = octRadius * Math.cos(Math.PI / 8);
    const sideLength = 2 * octRadius * Math.sin(Math.PI / 8) + wallThick * 0.42;

    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const dist = apothem + wallThick / 2;
      const wx = Math.sin(angle) * dist;
      const wz = Math.cos(angle) * dist;

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(sideLength, wallHeight, wallThick), wallMat);
      mesh.position.set(wx, wallHeight / 2 - 0.1, wz);
      mesh.rotation.y = angle;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      trayGroup.add(mesh);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(sideLength + 0.04, 0.09, wallThick + 0.04), trimMat);
      trim.position.set(wx, wallHeight - 0.06, wz);
      trim.rotation.y = angle;
      trayGroup.add(trim);

      const physDist = apothem + 0.5;
      const body = new CANNON.Body({ mass: 0, material: wallPhysicsMat });
      body.addShape(new CANNON.Box(new CANNON.Vec3(sideLength * 0.65, physWallHeight, 0.5)));
      body.position.set(Math.sin(angle) * physDist, physWallHeight / 2, Math.cos(angle) * physDist);
      body.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), angle);
      world.addBody(body);
      trayWallBodies.push(body);
    }
  } else {
    const floorGeo = new THREE.BoxGeometry(TRAY_WIDTH, 0.4, TRAY_DEPTH);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.2;
    floorMesh.receiveShadow = true;
    trayGroup.add(floorMesh);

    const wallsData = [
      { w: TRAY_WIDTH + wallThick * 2, h: wallHeight, d: wallThick, x: 0, z: -(TRAY_DEPTH / 2 + wallThick / 2) },
      { w: TRAY_WIDTH + wallThick * 2, h: wallHeight, d: wallThick, x: 0, z: (TRAY_DEPTH / 2 + wallThick / 2) },
      { w: wallThick, h: wallHeight, d: TRAY_DEPTH, x: -(TRAY_WIDTH / 2 + wallThick / 2), z: 0 },
      { w: wallThick, h: wallHeight, d: TRAY_DEPTH, x: (TRAY_WIDTH / 2 + wallThick / 2), z: 0 }
    ];

    wallsData.forEach(w => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w.w, w.h, w.d), wallMat);
      mesh.position.set(w.x, w.h / 2 - 0.1, w.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      trayGroup.add(mesh);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(w.w + 0.04, 0.09, w.d + 0.04), trimMat);
      trim.position.set(w.x, w.h - 0.06, w.z);
      trayGroup.add(trim);
    });

    const physWalls = [
      { x: 0, z: -(TRAY_DEPTH / 2), rotY: 0 },
      { x: 0, z: (TRAY_DEPTH / 2), rotY: Math.PI },
      { x: -(TRAY_WIDTH / 2), z: 0, rotY: Math.PI / 2 },
      { x: (TRAY_WIDTH / 2), z: 0, rotY: -Math.PI / 2 }
    ];

    physWalls.forEach(pw => {
      const body = new CANNON.Body({ mass: 0, material: wallPhysicsMat });
      body.addShape(new CANNON.Box(new CANNON.Vec3(TRAY_WIDTH, physWallHeight, 0.5)));
      body.position.set(pw.x, physWallHeight / 2, pw.z + (pw.z > 0 ? 0.5 : pw.z < 0 ? -0.5 : 0));
      if (pw.x !== 0) {
        body.position.set(pw.x + (pw.x > 0 ? 0.5 : -0.5), physWallHeight / 2, 0);
      }
      body.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), pw.rotY);
      world.addBody(body);
      trayWallBodies.push(body);
    });
  }

  scene.add(trayGroup);

  if (!trayFloorBody) {
    trayFloorBody = new CANNON.Body({ mass: 0, material: boardPhysicsMat });
    trayFloorBody.addShape(new CANNON.Plane());
    trayFloorBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    world.addBody(trayFloorBody);
  }
}
