import { MathUtils } from 'three';
import type { VRM, VRMHumanBoneName } from '@pixiv/three-vrm';
import type { TimeOfDay } from '../context/DayNight';

// Blend the single-paw idle gesture into the two-paw sign pose.
export function createBodyBehavior(vrm: VRM) {
  const names: VRMHumanBoneName[] = ['leftUpperArm', 'rightUpperArm', 'leftLowerArm', 'rightLowerArm', 'leftHand', 'rightHand', 'spine'];
  for (const side of ['left', 'right'] as const) {
    for (const finger of ['Index', 'Middle', 'Ring', 'Little'] as const) {
      names.push(`${side}${finger}Proximal`);
    }
  }
  const joints = names.map(name => {
    const node = vrm.humanoid.getNormalizedBoneNode(name);
    return { name, node, x: node?.rotation.x ?? 0, y: node?.rotation.y ?? 0, z: node?.rotation.z ?? 0 };
  });
  const debug = { mode: 'day', gesture: 'idle', strength: 0 };
  vrm.scene.userData.behavior = debug;
  let time = 0, start = -1, next = 5, side = 1;
  return (dt: number, mode: TimeOfDay, reduced: boolean, lift: number) => {
    time += dt;
    const duration = mode === 'night' ? 6 : 4;
    if (!reduced && time >= next && start < 0) { start = time; side *= -1; }
    const progress = start < 0 ? 0 : (time - start) / duration;
    const envelope = start < 0 || reduced ? 0 : Math.sin(Math.PI * MathUtils.clamp(progress, 0, 1)) ** 2;
    if (progress >= 1) { start = -1; next = time + 12 + Math.random() * 10; }
    const amount = (1 - lift) * envelope * (mode === 'night' ? 0.45 : 1);
    debug.mode = mode;
    debug.gesture = envelope > 0.01 ? (mode === 'night' ? 'drowse' : 'fidget') : 'idle';
    debug.strength = envelope;
    for (const joint of joints) {
      if (!joint.node) continue;
      let x = joint.x, z = joint.z;
      const paw = joint.name.startsWith('left') ? 1 : -1;
      const active = paw === side ? amount : 0;
      if (joint.name.endsWith('UpperArm')) {
        x += active * 0.12 + lift * 1.06;
        z -= paw * lift * 0.22;
      }
      if (joint.name.endsWith('LowerArm')) z += paw * active * 0.16;
      if (joint.name.endsWith('Hand')) {
        x += active * 0.025 * Math.sin(progress * Math.PI * 4);
        z += paw * lift * 0.8;
      }
      if (joint.name.endsWith('Proximal')) z += paw * lift * 0.52;
      if (joint.name === 'spine' && !reduced) {
        x += Math.sin(time * (mode === 'night' ? 0.8 : 1.15)) * 0.003;
        if (mode === 'night') x -= envelope * 0.009;
      }
      joint.node.rotation.set(x, joint.y, z);
    }
  };
}
