import * as THREE from "three";

export const destinations = ["projects", "experience", "about"] as const;

export function buildCoast() {
  const root = new THREE.Group();
  const box = new THREE.BoxGeometry(1, 1, 1);
  const materials = new Map<number, THREE.MeshLambertMaterial>();
  const parts: { object: THREE.Group; destination: string; joint: THREE.Group; kind: number }[] = [];
  function group(parent: THREE.Group, x = 0, y = 0, z = 0) {
    const child = new THREE.Group();
    child.position.set(x, y, z);
    parent.add(child);
    return child;
  }
  function block(parent: THREE.Group, x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
    let material = materials.get(color);
    if (!material) {
      material = new THREE.MeshLambertMaterial({ color });
      materials.set(color, material);
    }
    const mesh = new THREE.Mesh(box, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  let seed = 47;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }
  // A continuous field, seen straight along its depth axis. Its horizon stays
  // horizontal while the very same cubes change from sky blue to grass green.
  const fieldGeometry = new THREE.BoxGeometry(1, 1, 1);
  const normals = fieldGeometry.getAttribute("normal");
  const faceColors = [];
  for (let i = 0; i < normals.count; i++) {
    const shade = normals.getY(i) > .5 ? 1 : normals.getZ(i) > .5 ? .82 : .9;
    faceColors.push(shade, shade, shade);
  }
  fieldGeometry.setAttribute("color", new THREE.Float32BufferAttribute(faceColors, 3));
  const fieldMaterial = new THREE.MeshBasicMaterial({ vertexColors: true });
  const columns = 161, rows = 48;
  const field = new THREE.InstancedMesh(fieldGeometry, fieldMaterial, columns * rows);
  const transform = new THREE.Object3D();
  const sky = new THREE.Color(0xbdebf0);
  const grass = new THREE.Color(0x91c477);
  const pathColor = new THREE.Color(0xd9bc87);
  const color = new THREE.Color();
  const variations = Array.from({ length: columns * rows }, () => random());
  function resizeField(horizonDepth: number) {
    const back = -Math.max(6, horizonDepth);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const index = row * columns + col;
        const x = (col - (columns - 1) / 2) * 1.15;
        // Neighboring columns share a level horizon with small voxel steps.
        const edge = back + Math.round(Math.sin(col * .19) + Math.sin(col * .07)) * .45;
        const step = (42 - edge) / rows;
        const z = edge + (row + .5) * step;
        const p = Math.min(1, Math.max(0, (z - edge) / Math.max(1, -edge + 1)));
        const stagger = (Math.sin(col * .72) * .045 + variations[index] * .035) * Math.sin(p * Math.PI);
        const q = Math.min(1, Math.max(0, p + stagger));
        const t = q * q * (3 - 2 * q);
        transform.position.set(x, -.06, z);
        transform.scale.set(1.15, .35, step);
        transform.updateMatrix();
        field.setMatrixAt(index, transform.matrix);
        color.copy(sky).lerp(grass, t);
        if (Math.abs(x) < 15 && Math.abs(z - (1.7 + Math.sin(x * .33) * .55)) < .85)
          color.lerp(pathColor, .9);
        color.multiplyScalar(1 - t * variations[index] * .09);
        field.setColorAt(index, color);
      }
    }
    field.instanceMatrix.needsUpdate = true;
    if (field.instanceColor) field.instanceColor.needsUpdate = true;
    field.computeBoundingSphere();
  }
  resizeField(12);
  for (let n = 0; n < 65; n++) {
    const x = (random() - .5) * 50, z = 3 + random() * 15;
    block(root, x, .23, z, .12, .35, .12, 0x598b50);
    if (n % 3 === 0) block(root, x, .43, z, .24, .18, .24, n % 2 ? 0xf6cc75 : 0xe99881);
  }
  for (const x of [-11, -8, -3, 3, 9, 11]) {
    const z = -3.8;
    block(root, x, .8, z, .38, 1.5, .38, 0x895e40);
    for (let k = 0; k < 3; k++) {
      block(root, x, 1.55 + k * .42, z, 1.65 - k * .42, .48, 1.45 - k * .35, [0x438464, 0x55956a, 0x76ad70][k]);
    }
  }
  const positions = [[-7, -.7], [0, -1.8], [7, -.6]];
  positions.forEach(([x, z], kind) => {
    const house = group(root, x, .12, z);
    house.rotation.y = -.22;
    house.userData.destination = destinations[kind];
    const stone = 0xbda47b, wood = 0x926342, glass = 0x6eb9bc;
    block(house, 0, .1, 0, 3.7, .2, 3, stone);
    let joint: THREE.Group;
    if (kind === 0) {
      block(house, 0, .95, 0, 3.2, 1.65, 2.35, 0xe8c995);
      for (let k = 0; k < 4; k++)
        block(house, 0, 1.85 + k * .19, 0, 3.65, .2, 2.85 - k * .56, 0xc77451);
      block(house, .65, .65, 1.19, .65, 1.15, .12, wood);
      block(house, -.9, 1.05, 1.2, .8, .7, .12, glass);
      joint = group(house, 0, 1.65, 1.18);
      for (let k = 0; k < 8; k++)
        block(joint, -1.4 + k * .4, -.08, .37, .4, .16, .8, k % 2 ? 0xf6d391 : 0xc87554);
    } else if (kind === 1) {
      for (let k = 0; k < 6; k++)
        block(house, 0, .35 + k * .39, 0, 2.3 - k * .16, .4, 2.15 - k * .14, k % 2 ? stone : 0xcbb88e);
      block(house, 0, 2.55, 0, 1.8, .3, 1.8, 0xa86c48);
      joint = group(house, 0, 1.75, 1.18);
      block(joint, 0, 0, .08, .32, .32, .35, wood);
      for (let k = 0; k < 4; k++) {
        const arm = group(joint);
        arm.rotation.z = k * Math.PI / 2;
        block(arm, 0, .85, 0, .13, 1.65, .14, wood);
        for (let n = 0; n < 4; n++)
          block(arm, .23, .55 + n * .3, 0, .4, .22, .12, 0xe9c78b);
      }
    } else {
      block(house, 0, .95, 0, 3.1, 1.65, 2.6, 0xe4c49a);
      block(house, 0, 1.8, 0, 3.4, .25, 2.9, 0xab7353);
      for (let k = 0; k < 4; k++)
        block(house, 0, 2.05 + k * .22, 0, 2.25 - k * .42, .24, 2.1 - k * .4, 0x528c83);
      block(house, -.85, 1, 1.32, .7, .65, .12, glass);
      block(house, .7, .7, 1.32, .62, 1.15, .12, wood);
      joint = group(house, .85, 2, .5);
      block(joint, 0, .32, 0, .15, .65, .15, wood);
      block(joint, 0, .67, 0, .32, .32, 1, 0x547b88);
      block(joint, 0, .67, .52, .38, .38, .13, 0xf4c77d);
    }
    parts.push({ object: house, destination: destinations[kind], joint, kind });
  });
  // Batch the stationary ground and vegetation by material.
  const batches = new Map<THREE.Material, THREE.Mesh[]>();
  for (const child of [...root.children]) {
    if (!(child instanceof THREE.Mesh) || Array.isArray(child.material)) continue;
    const list = batches.get(child.material) ?? [];
    list.push(child);
    batches.set(child.material, list);
    root.remove(child);
  }
  const instances: THREE.InstancedMesh[] = [];
  batches.forEach((meshes, material) => {
    const batch = new THREE.InstancedMesh(box, material, meshes.length);
    meshes.forEach((mesh, index) => {
      mesh.updateMatrix();
      batch.setMatrixAt(index, mesh.matrix);
    });
    batch.instanceMatrix.needsUpdate = true;
    root.add(batch);
    instances.push(batch);
  });
  return { root, field, parts, resizeField, dispose() {
    field.dispose(); fieldGeometry.dispose(); fieldMaterial.dispose();
    instances.forEach(m => m.dispose()); box.dispose(); materials.forEach(m => m.dispose());
  } };
}
