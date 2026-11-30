'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Box, ChevronLeft, ChevronRight, CircleDot, LoaderCircle, Minus, Plus, RotateCcw, Rotate3d } from 'lucide-react';
import type { ModelViewerElement } from '@google/model-viewer';
import type { SupportedLocale } from '@/lib/seo';
import styles from './digital-plan-viewer.module.css';

const poster = '/images/digital-plan/prototype.webp';
const modelUrl = '/models/digitalis-terv.glb';
const initialOrbit = '26deg 60deg 82%';
const initialFieldOfView = '29deg';
const subscribeToHydration = () => () => {};

const copy = {
  hu: {
    label: 'Szemléltető modell', title: 'Kerámiakorona egy felső őrlőfogon',
    alt: 'Felső fogív elefántcsontszínű fogakkal és egy különálló, megtervezett koronával.',
    start: 'Megnézem 3D-ben', loading: 'A modell betöltése…', retry: 'Újrapróbálom',
    failure: 'A 3D-nézet most nem érhető el. A modellen látható fogívet az állóképen is megvizsgálhatja.',
    intro: 'A 3D-nézetben kiemelheti a koronát, és megnézheti az alatta lévő fogat.',
    gesture: 'Húzással vagy a nyílbillentyűkkel forgathatja a modellt.',
    lifted: 'A kiemelt korona alatt látható az előkészített fog formája.',
    lift: 'Korona kiemelése', seat: 'Korona visszahelyezése',
    left: 'Forgatás balra', right: 'Forgatás jobbra', closer: 'Nagyítás', further: 'Kicsinyítés',
    top: 'Nézet a rágófelszín felől', reset: 'Alaphelyzet', controls: 'A modell vezérlése',
  },
  en: {
    label: 'Illustrative model', title: 'A ceramic crown on an upper molar',
    alt: 'An upper dental arch with ivory teeth and an individually designed molar crown.',
    start: 'Explore in 3D', loading: 'Loading the model…', retry: 'Try again',
    failure: 'The interactive view is unavailable. The image shows the same dental arch.',
    intro: 'Open the 3D view to lift the crown and see the tooth beneath it.',
    gesture: 'Drag or use the arrow keys to rotate the model.',
    lifted: 'With the crown lifted, you can see the shape of the prepared tooth.',
    lift: 'Lift the crown', seat: 'Replace the crown',
    left: 'Rotate left', right: 'Rotate right', closer: 'Zoom in', further: 'Zoom out',
    top: 'View the chewing surfaces', reset: 'Reset view', controls: 'Model controls',
  },
  de: {
    label: 'Anschauungsmodell', title: 'Keramikkrone auf einem oberen Backenzahn',
    alt: 'Oberer Zahnbogen mit elfenbeinfarbenen Zähnen und einer eigens geplanten Backenzahnkrone.',
    start: 'In 3D ansehen', loading: 'Modell wird geladen…', retry: 'Erneut versuchen',
    failure: 'Die interaktive Ansicht ist derzeit nicht verfügbar. Das Bild zeigt denselben Zahnbogen.',
    intro: 'In der 3D-Ansicht können Sie die Krone anheben und den Zahn darunter ansehen.',
    gesture: 'Drehen Sie das Modell durch Ziehen oder mit den Pfeiltasten.',
    lifted: 'Unter der angehobenen Krone ist die Form des präparierten Zahns zu sehen.',
    lift: 'Krone anheben', seat: 'Krone wieder aufsetzen',
    left: 'Nach links drehen', right: 'Nach rechts drehen', closer: 'Vergrößern', further: 'Verkleinern',
    top: 'Blick auf die Kauflächen', reset: 'Ansicht zurücksetzen', controls: 'Modellsteuerung',
  },
  sk: {
    label: 'Názorný model', title: 'Keramická korunka na hornej stoličke',
    alt: 'Horný zubný oblúk so zubami vo farbe slonoviny a individuálne navrhnutou korunkou na stoličke.',
    start: 'Pozrieť v 3D', loading: 'Načítava sa model…', retry: 'Skúsiť znova',
    failure: 'Interaktívny náhľad teraz nie je dostupný. Na obrázku vidíte ten istý zubný oblúk.',
    intro: 'V 3D zobrazení môžete korunku nadvihnúť a pozrieť si zub pod ňou.',
    gesture: 'Model otočíte potiahnutím alebo šípkami na klávesnici.',
    lifted: 'Pod nadvihnutou korunkou vidíte tvar pripraveného zuba.',
    lift: 'Nadvihnúť korunku', seat: 'Nasadiť korunku späť',
    left: 'Otočiť doľava', right: 'Otočiť doprava', closer: 'Priblížiť', further: 'Oddialiť',
    top: 'Pohľad na žuvacie plochy', reset: 'Základný pohľad', controls: 'Ovládanie modelu',
  },
} satisfies Record<SupportedLocale, Record<string, string>>;

function Control({ label, Icon, onClick }: { label: string; Icon: typeof ChevronLeft; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}>
      <Icon size={18} strokeWidth={1.8} aria-hidden />
    </button>
  );
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function hasWebGL2() {
  const probe = document.createElement('canvas').getContext('webgl2');
  if (!probe) return false;
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  return true;
}

export default function DigitalPlanViewer({ locale, compact = false }: { locale: SupportedLocale; compact?: boolean }) {
  const t = copy[locale];
  const captionId = useId();
  const hydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const mount = useRef<HTMLDivElement>(null);
  const element = useRef<ModelViewerElement | null>(null);
  const motion = useRef(0);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'poster' | 'loading' | 'ready' | 'error'>('poster');
  const [crownLifted, setCrownLifted] = useState(false);

  useEffect(() => {
    const holder = mount.current;
    if (!attempt || !holder) return;
    let stopped = false;
    let viewer: ModelViewerElement | undefined;

    const fail = () => {
      if (stopped) return;
      stopped = true;
      window.clearTimeout(deadline);
      window.cancelAnimationFrame(motion.current);
      element.current = null;
      viewer?.remove();
      setStatus('error');
    };
    const deadline = window.setTimeout(fail, 30000);

    async function load() {
      if (!hasWebGL2()) throw new Error('WebGL2 unavailable');
      await import('@google/model-viewer');
      if (stopped || !holder) return;
      viewer = document.createElement('model-viewer');
      const model = viewer;
      model.alt = t.alt;
      model.setAttribute('a11y', JSON.stringify({ 'interaction-prompt': t.gesture }));
      model.className = styles.model;
      model.setAttribute('camera-controls', '');
      model.setAttribute('disable-pan', '');
      model.setAttribute('touch-action', 'pan-y');
      model.setAttribute('interaction-prompt', 'none');
      model.setAttribute('environment-image', 'legacy');
      model.setAttribute('tone-mapping', 'aces');
      model.setAttribute('exposure', '0.78');
      model.setAttribute('min-camera-orbit', 'auto 1deg 40%');
      model.setAttribute('max-camera-orbit', 'auto 105deg 150%');
      model.fieldOfView = initialFieldOfView;
      model.setAttribute('min-field-of-view', '18deg');
      model.setAttribute('max-field-of-view', '40deg');
      model.setAttribute('shadow-intensity', '0.7');
      model.setAttribute('shadow-softness', '1');
      model.setAttribute('interpolation-decay', prefersReducedMotion() ? '1' : '55');
      model.cameraOrbit = initialOrbit;
      model.animationName = 'LiftCrown';
      model.setAttribute('loading', 'eager');
      model.addEventListener('error', fail);
      model.addEventListener('load', () => {
        if (stopped) return;
        window.clearTimeout(deadline);
        element.current = model;
        setStatus('ready');
      }, { once: true });
      // Ordinary wheel scrolling belongs to the page. Pinching, the keyboard
      // and the zoom controls still zoom the model.
      model.addEventListener('wheel', event => {
        if (!event.ctrlKey) event.stopPropagation();
      }, { capture: true, passive: true });
      model.src = modelUrl;
      holder.replaceChildren(model);
    }
    load().catch(fail);
    return () => {
      stopped = true;
      window.clearTimeout(deadline);
      window.cancelAnimationFrame(motion.current);
      viewer?.remove();
      element.current = null;
    };
  }, [attempt, t]);

  function start() {
    setCrownLifted(false);
    setStatus('loading');
    setAttempt(previous => previous + 1);
  }

  function rotate(direction: number) {
    const model = element.current;
    if (!model) return;
    const orbit = model.getCameraOrbit();
    model.cameraOrbit = `${orbit.theta + direction * Math.PI / 6}rad ${orbit.phi}rad ${orbit.radius}m`;
  }

  function moveCrown(lift: boolean) {
    const model = element.current;
    if (!model) return;
    window.cancelAnimationFrame(motion.current);
    model.pause();
    const from = model.currentTime;
    const to = lift ? Math.max(0, model.duration - 0.001) : 0;
    setCrownLifted(lift);
    if (prefersReducedMotion() || from === to) {
      model.currentTime = to;
      return;
    }
    const startTime = performance.now();
    function animate(now: number) {
      if (!model || model !== element.current) return;
      const progress = Math.min(1, (now - startTime) / 420);
      const eased = progress * progress * (3 - 2 * progress);
      model.currentTime = from + (to - from) * eased;
      if (progress < 1) motion.current = window.requestAnimationFrame(animate);
    }
    motion.current = window.requestAnimationFrame(animate);
  }

  function setView(orbit: string) {
    const model = element.current;
    if (!model) return;
    model.cameraOrbit = orbit;
    model.fieldOfView = initialFieldOfView;
    // Dragging and pinching move the camera without changing these attributes.
    // Reapply even the same preset when returning from a user-controlled view.
    model.requestUpdate('cameraOrbit');
    model.requestUpdate('fieldOfView');
  }

  const ready = status === 'ready';

  return (
    <figure className={styles.figure} data-compact={compact || undefined} data-viewer-state={status} aria-labelledby={captionId}>
      <noscript><style>{`.${styles.action} { display: none !important; }`}</style></noscript>
      <div className={styles.stage}>
        {!ready && <Image className={styles.poster} fill sizes={compact ? '(max-width: 760px) 100vw, 700px' : '(max-width: 1180px) 100vw, 1100px'} src={poster} alt={t.alt} />}
        <div ref={mount} className={styles.modelMount} aria-hidden={!ready} />
        <span className={styles.label}><Box size={14} strokeWidth={1.65} aria-hidden />{t.label}</span>
        {ready && (
          <div role="group" aria-label={t.controls} className={styles.dock}>
            <Control label={t.left} Icon={ChevronLeft} onClick={() => rotate(-1)} />
            <Control label={t.right} Icon={ChevronRight} onClick={() => rotate(1)} />
            <Control label={t.further} Icon={Minus} onClick={() => element.current?.zoom(-2)} />
            <Control label={t.closer} Icon={Plus} onClick={() => element.current?.zoom(2)} />
            <Control label={t.top} Icon={CircleDot} onClick={() => setView('0deg 4deg 99%')} />
            <Control label={t.reset} Icon={RotateCcw} onClick={() => {
              setView(initialOrbit);
              moveCrown(false);
            }} />
          </div>
        )}
      </div>
      <figcaption className={styles.bar}>
        <div className={styles.copy}>
          <span id={captionId} className={styles.title}>{t.title}</span>
          <p role="status">{status === 'error' ? t.failure : status === 'loading' ? t.loading : ready ? (crownLifted ? t.lifted : t.gesture) : t.intro}</p>
        </div>
        {ready ? (
          <button type="button" className={styles.action} onClick={() => moveCrown(!crownLifted)}>
            {crownLifted ? <ArrowDownToLine aria-hidden /> : <ArrowUpFromLine aria-hidden />}
            {crownLifted ? t.seat : t.lift}
          </button>
        ) : (
          <button type="button" className={styles.action} disabled={!hydrated || status === 'loading'} onClick={start}>
            {status === 'loading' ? <LoaderCircle aria-hidden className={styles.spinner} /> : <Rotate3d aria-hidden />}
            {status === 'error' ? t.retry : status === 'loading' ? t.loading : t.start}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
