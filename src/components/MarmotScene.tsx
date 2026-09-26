import { MathUtils } from 'three';
import MarmotSign from './MarmotSign';
import { useDayNight } from '../context/DayNight';
import type { TimeOfDay } from '../context/DayNight';
import { useLanguage } from '../i18n/Language';
import { Component, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { profile } from '../data/profile';
import { VRMUtils, type VRM } from '@pixiv/three-vrm';
import { loadMarmot } from '../lib/vrm';
import { createAnimator } from '../lib/animateMarmot';
import type { PointerState } from '../hooks/usePointerTracking';
import { useReducedMotion } from '../hooks/useReducedMotion';

declare global { interface Window { __marmot?: VRM } }

function Model({ vrm, pointer, reduced, mode, signText }: {
  vrm: VRM; pointer: RefObject<PointerState>; reduced: boolean; mode: TimeOfDay; signText?: string;
}) {
  const animate = useMemo(() => createAnimator(vrm), [vrm]);
  const progress = useRef(0);
  const lift = useRef(0);
  useFrame(({ camera, gl }, delta) => {
    const target = signText ? 1 : 0;
    const step = Math.min(delta, 0.08) / (signText ? 0.62 : 0.48);
    progress.current = reduced ? target : MathUtils.clamp(progress.current + (signText ? step : -step), 0, 1);
    lift.current = MathUtils.smootherstep(progress.current, 0, 1);
    animate(delta, pointer.current, reduced, camera, gl.domElement.getBoundingClientRect(), mode, lift.current);
  }, -1);
  return <>
    <primitive object={vrm.scene} dispose={null} />
    <MarmotSign vrm={vrm} text={signText} lift={lift} />
  </>;
}

function AvatarFallback() {
  const { t } = useLanguage();
  return <div className="avatar-fallback"><img src={profile.photo} alt={profile.name} /><p>{t('Marmot is unavailable.')}</p></div>;
}
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <AvatarFallback /> : this.props.children; }
}

export default function MarmotScene({ pointer, signText }: { pointer: RefObject<PointerState>; signText?: string }) {
  const { t } = useLanguage();
  const { mode } = useDayNight();
  const [vrm, setVrm] = useState<VRM>();
  const [error, setError] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabActive, setTabActive] = useState(!document.hidden);
  const reduced = useReducedMotion();
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    let model: VRM | undefined;
    loadMarmot().then(value => {
      if (disposed) { VRMUtils.deepDispose(value.scene); return; }
      model = value;
      if (import.meta.env.DEV) window.__marmot = value;
      setVrm(value);
    }).catch(() => { if (!disposed) setError(true); });
    return () => { disposed = true; if (model) VRMUtils.deepDispose(model.scene); if (import.meta.env.DEV) delete window.__marmot; };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (container.current) observer.observe(container.current);
    const visibility = () => setTabActive(!document.hidden);
    document.addEventListener('visibilitychange', visibility);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  return <div ref={container} className="canvas-container" data-sign-text={signText} data-model-state={error ? 'error' : vrm ? 'ready' : 'loading'}>
    {error ? <AvatarFallback /> : <SceneBoundary>
      {!vrm && <div className="model-loading" role="status">{t('Waking up Marmot…')}</div>}
      <Canvas camera={{ position: [0, 0.515, 1.35], rotation: [0, 0, 0], fov: 28 }}
        dpr={[1, 1.5]} frameloop={visible && tabActive && !reduced ? 'always' : 'demand'}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => { gl.domElement.addEventListener('webglcontextlost', () => setError(true), { once: true }); }}
        fallback={<AvatarFallback />} aria-label={t("Marmot, an interactive 3D avatar that follows your pointer")}>
        <ambientLight intensity={mode === 'night' ? 1.8 : 2.5} />
        <hemisphereLight args={[mode === 'night' ? '#cadcf5' : '#fff5e5', '#777368', 2]} />
        <directionalLight position={[1, 1.5, 3]} intensity={mode === 'night' ? 2.6 : 4} color={mode === 'night' ? '#d9e6ff' : '#fff4df'} />
        <directionalLight position={[-3, 2, 1]} intensity={2} color="#ffffff" />
        <directionalLight position={[1, 3, -2]} intensity={1.1} color="#c3ee8f" />
        {vrm && <Model vrm={vrm} pointer={pointer} reduced={reduced} mode={mode} signText={signText} />}
      </Canvas>
    </SceneBoundary>}
  </div>;
}
