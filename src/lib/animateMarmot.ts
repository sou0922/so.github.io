import { createBodyBehavior } from './marmotBehavior';
import type { TimeOfDay } from '../context/DayNight';
import { MathUtils, Vector3 } from 'three';
import type { Camera } from 'three';
import type { VRM, VRMHumanBoneName } from '@pixiv/three-vrm';
import type { PointerState } from '../hooks/usePointerTracking';

// All frame-loop state is allocated once. Rates are independent of frame rate.
export function createAnimator(vrm: VRM) {
  const bone = (name: VRMHumanBoneName) => vrm.humanoid.getNormalizedBoneNode(name);
  const head = bone('head');
  const animateBody = createBodyBehavior(vrm);
  const chest = bone('upperChest') ?? bone('chest');
  const tracks = [
    { node: bone('leftEye'), yaw: 18, pitchUp: 10, pitchDown: 12, speed: 15 },
    { node: bone('rightEye'), yaw: 18, pitchUp: 10, pitchDown: 12, speed: 15 },
    { node: head, yaw: 15, pitchUp: 8, pitchDown: 19, speed: 7 },
    { node: bone('neck'), yaw: 6, pitchUp: 3, pitchDown: 9, speed: 4 },
    { node: chest, yaw: 2, pitchUp: 0.6, pitchDown: 1.5, speed: 2 },
  ];
  const hasBlink = Boolean(vrm.expressionManager?.getExpression('blink'));
  const hasHappy = Boolean(vrm.expressionManager?.getExpression('happy'));
  const leftEye = vrm.humanoid.getRawBoneNode('leftEye');
  const rightEye = vrm.humanoid.getRawBoneNode('rightEye');
  const projected = new Vector3();
  const otherEye = new Vector3();
  let elapsed = 0;
  let nextBlink = 3 + Math.random() * 4;
  let blinkStart = -1;
  const deadZone = (n: number) => Math.sign(n) * Math.max(0, Math.abs(n) - 0.1) / 0.9;
  return (delta: number, pointer: PointerState, reduced: boolean, camera: Camera, rect: DOMRect, mode: TimeOfDay, lift: number) => {
    const dt = Math.min(delta, 0.05);
    elapsed += dt;
    const now = performance.now();
    const reaction = now < pointer.reactionUntil ? pointer.reaction : '';
    let x = 0, y = 0;
    const focusedReaction = reaction === 'projects' || reaction === 'github';
    const sinceTouch = now - pointer.lastMove;
    const attention = pointer.touch && !pointer.touching ? 1 - MathUtils.smoothstep(sinceTouch, 1300, 2400) : 1;
    if ((pointer.active || focusedReaction) && attention > 0 && head) {
      // Project the actual face into screen coordinates, not the viewport center.
      // Eye midpoint is closer to the face than the head bone (at the base of the skull).
      if (leftEye && rightEye) {
        leftEye.getWorldPosition(projected);
        rightEye.getWorldPosition(otherEye);
        projected.add(otherEye).multiplyScalar(0.5);
      } else head.getWorldPosition(projected);
      projected.project(camera);
      const faceX = rect.left + (projected.x + 1) * rect.width / 2;
      const faceY = rect.top + (1 - projected.y) * rect.height / 2;
      x = deadZone(MathUtils.clamp((pointer.clientX - faceX) / Math.max(rect.width * 0.55, 120), -1, 1));
      y = deadZone(MathUtils.clamp((faceY - pointer.clientY) / Math.max(rect.height * 0.55, 120), -1, 1));
    }
    if (pointer.touch) {
      x *= attention;
      y *= attention;
    } else if (pointer.active && now - pointer.lastMove > 8000 && !focusedReaction) {
      x = Math.sin(elapsed * 0.36) * 0.22;
      y = Math.sin(elapsed * 0.21) * 0.1;
    }
    const amount = reduced ? 0 : 1;
    for (const track of tracks) {
      if (!track.node) continue;
      const alpha = reduced ? 1 : 1 - Math.exp(-track.speed * (mode === 'night' ? 0.65 : 1) * dt);
      // VRM 0 normalized bone axes: positive pitch raises the avatar’s gaze.
      track.node.rotation.y = MathUtils.lerp(track.node.rotation.y, x * MathUtils.degToRad(track.yaw) * amount, alpha);
      const pitch = y < 0 ? track.pitchDown : track.pitchUp;
      track.node.rotation.x = MathUtils.lerp(track.node.rotation.x, y * MathUtils.degToRad(pitch) * amount, alpha);
    }
    if (head) head.rotation.z = MathUtils.damp(head.rotation.z, !reduced && reaction === 'chat' ? Math.sin(elapsed * 2) * 0.012 : reaction === 'about' && !reduced ? 0.045 : 0, 5, dt);
    if (chest && !reduced) chest.rotation.x += Math.sin(elapsed * 1.65) * 0.00012;
    if (elapsed >= nextBlink && blinkStart < 0) blinkStart = elapsed;
    let blink = 0;
    if (blinkStart >= 0) {
      const t = (elapsed - blinkStart) / 0.17;
      blink = t < 1 ? Math.sin(t * Math.PI) : 0;
      if (t >= 1) { blinkStart = -1; nextBlink = elapsed + 3 + Math.random() * 4; }
    }
    if (hasBlink) vrm.expressionManager?.setValue('blink', blink);
    if (hasHappy) {
      const currentJoy = vrm.expressionManager?.getValue('happy') ?? 0;
      vrm.expressionManager?.setValue('happy', MathUtils.damp(currentJoy, reaction === 'contact' ? 0.28 : 0.035, 5, dt));
    }
    animateBody(dt, mode, reduced, lift);
    vrm.update(dt);
  };
}
