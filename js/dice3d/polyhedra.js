/* global THREE, CANNON */

/** Cria textura Canvas 2D para cada face numerada do dado */
export function createFaceTexture(label, bgColorHex, isD4 = false, triangularFace = false) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColorHex;
  ctx.fillRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, 'rgba(255,255,255,0.14)');
  grad.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, size - 20, size - 20);

  if (isD4) {
    // Seta dourada apontando para o vértice superior (ponta vencedora do D4)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(size / 2, 16);
    ctx.lineTo(size / 2 - 34, 72);
    ctx.lineTo(size / 2 + 34, 72);
    ctx.closePath();
    ctx.fillStyle = '#fbbf24';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 6;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(size / 2, 28);
    ctx.lineTo(size / 2 - 14, 54);
    ctx.lineTo(size / 2 + 14, 54);
    ctx.closePath();
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(size / 2, 128);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 84px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillText(label, 0, 0);

    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-26, 46, 52, 7);
    ctx.restore();
  } else {
    // Faces triangulares (D4/D8/D20) são projetadas como um triângulo inscrito na
    // textura: no topo do glifo só cabem ~87px (34% de 256). Nesse caso (D8/D20;
    // o D4 usa a seta acima) rótulos de 2 dígitos em 102px passavam desse limite
    // e apareciam cortados, então a fonte encolhe com measureText até o rótulo
    // caber; 1 dígito permanece em 102px. As demais faces (D6/D10/D12/D100) são
    // mais largas e mantêm o tamanho original.
    const baseFontSize = label.length >= 3 ? 78 : 102;
    let fontSize = baseFontSize;
    if (triangularFace) {
      const maxTextWidth = size * 0.34;
      ctx.font = `900 ${fontSize}px Inter, sans-serif`;
      while (ctx.measureText(label).width > maxTextWidth && fontSize > 40) {
        fontSize -= 2;
        ctx.font = `900 ${fontSize}px Inter, sans-serif`;
      }
    }
    ctx.save();
    ctx.translate(size / 2, size / 2 + 4);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillText(label, 0, 0);

    if (label === '6' || label === '9') {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-26, 56, 52, 7);
    }
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

/** Constrói geometria de D10 / D100 com projeção UV ortogonal 1:1 (sem distorção) */
function createD10Geometry(radius = 0.88, height = 0.92, isD100 = false) {
  const geo = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const faceNormals = [];

  const topApex = new THREE.Vector3(0, height, 0);
  const botApex = new THREE.Vector3(0, -height, 0);
  const ring = [];
  const k = 0.105 * height;

  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI * 2) / 10;
    const y = (i % 2 === 0) ? k : -k;
    ring.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }

  function pushFace(pA, pB, pC, pD, apexPoint, faceIdx) {
    const cb = new THREE.Vector3().subVectors(pC, pB);
    const ab = new THREE.Vector3().subVectors(pA, pB);
    const normal = new THREE.Vector3().crossVectors(cb, ab).normalize();
    const center = new THREE.Vector3().add(pA).add(pB).add(pC).add(pD).multiplyScalar(0.25);
    if (normal.dot(center) < 0) {
      normal.negate();
      [pB, pD] = [pD, pB];
    }

    const tangentY = new THREE.Vector3().subVectors(apexPoint, center).normalize();
    const tangentX = new THREE.Vector3().crossVectors(tangentY, normal).normalize();
    const uvScale = radius * 1.38;

    const projectUV = (v) => {
      const rel = new THREE.Vector3().subVectors(v, center);
      return [
        0.5 + rel.dot(tangentX) / uvScale,
        0.5 + rel.dot(tangentY) / uvScale
      ];
    };

    const uvA = projectUV(pA);
    const uvB = projectUV(pB);
    const uvC = projectUV(pC);
    const uvD = projectUV(pD);

    positions.push(
      pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, pC.x, pC.y, pC.z,
      pA.x, pA.y, pA.z, pC.x, pC.y, pC.z, pD.x, pD.y, pD.z
    );
    uvs.push(
      uvA[0], uvA[1], uvB[0], uvB[1], uvC[0], uvC[1],
      uvA[0], uvA[1], uvC[0], uvC[1], uvD[0], uvD[1]
    );
    geo.addGroup(faceIdx * 6, 6, faceIdx);
    const val = isD100 ? (faceIdx + 1) * 10 : (faceIdx + 1);
    faceNormals.push({ normal: normal.clone(), value: val });
  }

  let faceIdx = 0;
  for (let i = 0; i < 5; i++) {
    const idx = i * 2;
    pushFace(topApex, ring[idx], ring[(idx + 1) % 10], ring[(idx + 2) % 10], topApex, faceIdx++);
  }
  for (let i = 0; i < 5; i++) {
    const idx = i * 2 + 1;
    pushFace(botApex, ring[(idx + 2) % 10], ring[(idx + 1) % 10], ring[idx], botApex, faceIdx++);
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return { geometry: geo, faceNormals };
}

/** Constrói geometria de D12 agrupando triângulos pentagonais */
function createD12Geometry(radius = 0.85) {
  const baseGeo = new THREE.DodecahedronGeometry(radius, 0);
  const posAttr = baseGeo.attributes.position;
  const triangles = [];

  for (let i = 0; i < posAttr.count; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(posAttr, i);
    const b = new THREE.Vector3().fromBufferAttribute(posAttr, i + 1);
    const c = new THREE.Vector3().fromBufferAttribute(posAttr, i + 2);
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    triangles.push({ a, b, c, n, used: false });
  }

  const groups = [];
  for (let i = 0; i < triangles.length; i++) {
    if (triangles[i].used) continue;
    const group = [triangles[i]];
    triangles[i].used = true;
    for (let j = i + 1; j < triangles.length; j++) {
      if (!triangles[j].used && triangles[i].n.dot(triangles[j].n) > 0.98) {
        triangles[j].used = true;
        group.push(triangles[j]);
      }
    }
    groups.push(group);
  }

  const geo = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const faceNormals = [];

  groups.forEach((grp, idx) => {
    const normal = grp[0].n.clone();
    const centroid = new THREE.Vector3();
    let vCount = 0;
    grp.forEach(t => {
      centroid.add(t.a).add(t.b).add(t.c);
      vCount += 3;
    });
    centroid.divideScalar(vCount);

    const up = Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const tangentX = new THREE.Vector3().crossVectors(up, normal).normalize();
    const tangentY = new THREE.Vector3().crossVectors(normal, tangentX).normalize();

    const startVertex = positions.length / 3;
    grp.forEach(t => {
      [t.a, t.b, t.c].forEach(v => {
        positions.push(v.x, v.y, v.z);
        const rel = new THREE.Vector3().subVectors(v, centroid);
        const u = 0.5 + (rel.dot(tangentX) / (radius * 1.45));
        const vv = 0.5 + (rel.dot(tangentY) / (radius * 1.45));
        uvs.push(u, vv);
      });
    });

    geo.addGroup(startVertex, grp.length * 3, idx);
    faceNormals.push({ normal, value: idx + 1 });
  });

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return { geometry: geo, faceNormals };
}

/** Fabrica geometria, mapa de normais e UVs proporcionais para qualquer tipo de dado */
export function buildPolyhedronData(type, radius) {
  if (type === 'd6') {
    const geo = new THREE.BoxGeometry(radius * 1.45, radius * 1.45, radius * 1.45);
    const faceNormals = [
      { normal: new THREE.Vector3(1, 0, 0), value: 1 },
      { normal: new THREE.Vector3(-1, 0, 0), value: 6 },
      { normal: new THREE.Vector3(0, 1, 0), value: 2 },
      { normal: new THREE.Vector3(0, -1, 0), value: 5 },
      { normal: new THREE.Vector3(0, 0, 1), value: 3 },
      { normal: new THREE.Vector3(0, 0, -1), value: 4 }
    ];
    return { geometry: geo, faceNormals, isD4: false };
  }

  if (type === 'd10') {
    return { ...createD10Geometry(radius * 0.98, radius * 1.02, false), isD4: false };
  }

  if (type === 'd100') {
    return { ...createD10Geometry(radius * 1.02, radius * 1.06, true), isD4: false };
  }

  if (type === 'd12') {
    return { ...createD12Geometry(radius * 0.95), isD4: false };
  }

  let baseGeo;
  if (type === 'd4') baseGeo = new THREE.TetrahedronGeometry(radius * 1.15, 0);
  else if (type === 'd8') baseGeo = new THREE.OctahedronGeometry(radius * 1.02, 0);
  else baseGeo = new THREE.IcosahedronGeometry(radius, 0);

  const nonIndexed = baseGeo.index ? baseGeo.toNonIndexed() : baseGeo;
  const pos = nonIndexed.attributes.position;
  const faceCount = pos.count / 3;
  const uvs = [];
  const faceNormals = [];

  for (let f = 0; f < faceCount; f++) {
    const a = new THREE.Vector3().fromBufferAttribute(pos, f * 3);
    const b = new THREE.Vector3().fromBufferAttribute(pos, f * 3 + 1);
    const c = new THREE.Vector3().fromBufferAttribute(pos, f * 3 + 2);
    const normal = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();

    const centroid = new THREE.Vector3().add(a).add(b).add(c).divideScalar(3);
    const tangentY = new THREE.Vector3().subVectors(a, centroid).normalize();
    const tangentX = new THREE.Vector3().crossVectors(tangentY, normal).normalize();
    const circumRadius = a.distanceTo(centroid);
    const uvScale = type === 'd4' ? circumRadius * 2.15 : circumRadius * 2.35;

    [a, b, c].forEach(v => {
      const rel = new THREE.Vector3().subVectors(v, centroid);
      const u = 0.5 + rel.dot(tangentX) / uvScale;
      const vv = 0.5 + rel.dot(tangentY) / uvScale;
      uvs.push(u, vv);
    });

    nonIndexed.addGroup(f * 3, 3, f);
    faceNormals.push({ normal, value: f + 1 });
  }

  nonIndexed.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  nonIndexed.computeVertexNormals();
  return { geometry: nonIndexed, faceNormals, isD4: type === 'd4' };
}

/** Converte geometria Three.js em corpo rígido convexo para colisão física exata */
export function createCannonConvexShape(geometry) {
  const pos = geometry.attributes.position;
  const vertices = [];
  const uniqueMap = new Map();

  function getUniqueIndex(v) {
    const key = `${v.x.toFixed(4)}_${v.y.toFixed(4)}_${v.z.toFixed(4)}`;
    if (uniqueMap.has(key)) return uniqueMap.get(key);
    const idx = vertices.length;
    vertices.push(new CANNON.Vec3(v.x, v.y, v.z));
    uniqueMap.set(key, idx);
    return idx;
  }

  const faces = [];
  for (let i = 0; i < pos.count; i += 3) {
    const i0 = getUniqueIndex(new THREE.Vector3().fromBufferAttribute(pos, i));
    const i1 = getUniqueIndex(new THREE.Vector3().fromBufferAttribute(pos, i + 1));
    const i2 = getUniqueIndex(new THREE.Vector3().fromBufferAttribute(pos, i + 2));
    if (i0 !== i1 && i1 !== i2 && i0 !== i2) {
      faces.push([i0, i1, i2]);
    }
  }

  return new CANNON.ConvexPolyhedron(vertices, faces);
}
