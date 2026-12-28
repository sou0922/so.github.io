import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace, Vector3, type Group } from 'three';
import type { VRM } from '@pixiv/three-vrm';

interface SignProps {
  vrm: VRM;
  text?: string;
  lift: RefObject<number>;
}

export default function MarmotSign({ vrm, text, lift }: SignProps) {
  const group = useRef<Group>(null);
  const invalidate = useThree(state => state.invalidate);
  const left = useMemo(() => new Vector3(), []);
  const right = useMemo(() => new Vector3(), []);
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 384;
    const value = new CanvasTexture(canvas);
    value.colorSpace = SRGBColorSpace;
    return value;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);
  useLayoutEffect(() => {
    // Retain the last reply while the board is being lowered.
    if (text) {
      const ctx = texture.image.getContext('2d')!;
      ctx.fillStyle = '#ffedb9';
      ctx.fillRect(0, 0, 1024, 384);
      ctx.strokeStyle = '#aa6c38';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(18, 18, 988, 348, 24);
      ctx.stroke();
      ctx.fillStyle = '#39291d';
      ctx.font = 'bold 92px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = ctx.measureText(text).width > 784 ? text.split(/ (?=\S+$)/) : [text];
      lines.forEach((line, index) => ctx.fillText(line, 512, 192 + (index - (lines.length - 1) / 2) * 110, 784));
      texture.needsUpdate = true;
    }
    invalidate();
  }, [text, texture, invalidate]);

  useFrame(() => {
    const board = group.current;
    const a = vrm.humanoid.getRawBoneNode('leftHand');
    const b = vrm.humanoid.getRawBoneNode('rightHand');
    if (!board || !a || !b) return;
    board.visible = lift.current > 0;
    if (!board.visible) return;
    a.getWorldPosition(left);
    b.getWorldPosition(right);
    const lowered = 1 - lift.current;
    board.position.copy(left).add(right).multiplyScalar(0.5);
    // Keep the front face between the wrists and curled fingertips as the chest turns.
    board.position.y -= 0.24 * lowered ** 2;
    board.position.z = Math.max(0.132, board.position.z + 0.022);
    board.rotation.set(-0.42 * lowered, Math.atan2(right.z - left.z, left.x - right.x),
      Math.atan2(left.y - right.y, left.x - right.x), 'YZX');
  });
  return <group name="MarmotSign" ref={group} visible={false}>
    <mesh><boxGeometry args={[0.43, 0.17, 0.014]} /><meshStandardMaterial color="#805232" roughness={1} /></mesh>
    <mesh position={[0, 0, 0.008]}><planeGeometry args={[0.42, 0.16]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
  </group>;
}
