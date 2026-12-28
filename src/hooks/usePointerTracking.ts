import { useEffect, useRef } from 'react';
export interface PointerState {
  clientX: number; clientY: number;
  touching: boolean; touch: boolean; active: boolean; lastMove: number; reaction: string; reactionUntil: number;
}
export function usePointerTracking() {
  const pointer = useRef<PointerState>({ clientX: 0, clientY: 0, touching: false, touch: false, active: false, lastMove: 0, reaction: '', reactionUntil: 0});
  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      pointer.current.touch = event.pointerType === 'touch';
      pointer.current.touching = pointer.current.touch;
      pointer.current.clientX = event.clientX;
      pointer.current.clientY = event.clientY;
      pointer.current.active = true;
      pointer.current.lastMove = performance.now();
    };
    const release = (event: PointerEvent) => {
      if (!event.isPrimary || event.pointerType !== 'touch') return;
      pointer.current.touching = false;
      pointer.current.lastMove = performance.now();
    };
    const leave = (event: Event) => {
      if (event instanceof PointerEvent && event.pointerType === 'touch') return;
      pointer.current.touching = false;
      pointer.current.active = false;
      pointer.current.reaction = '';
    };
    const react = (event: Event) => {
      const target = (event.target as Element).closest<HTMLElement>('[data-reaction]');
      if (!target) return;
      pointer.current.reaction = target.dataset.reaction ?? '';
      pointer.current.reactionUntil = performance.now() + 1600;
      if (event.type === 'focusin') {
        const rect = target.getBoundingClientRect();
        pointer.current.clientX = rect.left + rect.width / 2;
        pointer.current.clientY = rect.top + rect.height / 2;
      }
    };
    window.addEventListener('pointerdown', move, true);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    document.addEventListener('pointerover', react);
    document.addEventListener('focusin', react);
    document.addEventListener('pointerdown', react);
    return () => {
      window.removeEventListener('pointerdown', move, true);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
      document.removeEventListener('pointerover', react);
      document.removeEventListener('focusin', react);
      document.removeEventListener('pointerdown', react);
    };
  }, []);
  return pointer;
}
