'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Columns2, Pause, Play, RotateCcw, X } from 'lucide-react';
import { stageAt, stagePositions, studyCopy } from './content';
import { attachTimeline } from './runtime';
import type { DirectVeneerAnimationProps, SceneStatus } from './types';
import s from './study.module.css';

export default function DirectVeneerStudy(props: DirectVeneerAnimationProps) {
  const { locale = 'hu', progress, assetBase = '/images/veneer-study', mode = progress === undefined ? 'scroll' : 'controlled' } = props;
  const c = studyCopy[locale];
  const manual = mode === 'manual';
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  const timeline = useRef<ReturnType<typeof attachTimeline> | null>(null);
  const [stage, setStage] = useState(stageAt(progress ?? 0));
  const [state, setState] = useState<SceneStatus>(props.disabled ? 'disabled' : 'loading');
  const [playing, setPlaying] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const finished = useRef(false);
  const [compare, setCompare] = useState(false);
  const [split, setSplit] = useState(0.5);

  useEffect(() => { latest.current = props; }, [props]);
  useEffect(() => {
    const player = attachTimeline({
      root: root.current!, panel: panel.current!, canvas: canvas.current!,
      read: () => latest.current, stage: setStage, status: setState, playing: setPlaying,
      endCompare: () => setCompare(false),
      progressChanged: value => {
        if (finished.current !== (value >= .999)) {
          finished.current = value >= .999;
          setAtEnd(finished.current);
        }
        latest.current.onProgressChange?.(value);
      },
    });
    timeline.current = player;
    return () => { player.dispose(); timeline.current = null; };
  }, [mode, assetBase, props.quality, props.disabled, props.reducedMotion, props.mobile?.quality, props.mobile?.maxDpr, props.camera?.zoom, props.camera?.orbit, props.camera?.elevation]);
  useEffect(() => { if (typeof progress === 'number') timeline.current?.controlled(progress); }, [mode, progress]);

  const staticView = ['reduced', 'disabled', 'fallback'].includes(state);
  function toggleCompare() {
    timeline.current?.compare(compare ? null : split);
    setCompare(!compare);
  }
  const folder = assetBase.replace(/\/$/, '');
  const [name, chapterCopy] = c.steps[stage];
  const description = manual && stage === c.steps.length - 1 ? c.manualResult : chapterCopy;
  const orbitReady = manual && state === 'ready' && !props.disabled;
  const showSplit = !manual && compare;
  const poster = manual ? (staticView ? (atEnd ? '/after.webp' : '/before.webp') : '/poster.webp')
    : showSplit ? '/before.webp' : stage >= 3 ? '/after.webp' : '/poster.webp';
  const playLabel = playing ? c.pause : atEnd ? (manual && staticView ? c.showBefore : c.replay) : c.play;
  const stageElements = c.steps.map(([label], i) => {
    const indicator = <><span className={s.rail} aria-hidden="true"/><span className={s.number} aria-hidden="true">{String(i+1).padStart(2,'0')}</span><span>{label}</span></>;
    const stageProps = {
      className: s.step,
      'data-veneer-stage': i,
      'aria-current': i === stage ? 'step' as const : undefined,
      'data-past': i < stage,
    };
    return manual ? <li key={i} {...stageProps}>{indicator}</li> : <button key={i} type="button" {...stageProps}
      disabled={mode === 'controlled' && !props.onSeek} aria-label={c.chapter+' '+(i+1)+'. '+label}
      onClick={() => timeline.current?.seek(stagePositions[i])}>{indicator}</button>;
  });

  return <section id="mosoly-atalakulas" ref={root} className={s.root} data-veneer-scroll="" data-veneer-state={state} data-mode={mode} aria-labelledby="smile-study-title">
    <a className={s.skip} href="#ajanlatok" onClick={() => timeline.current?.pause()}>{c.skip}</a>
    <div className={s.panel} ref={panel}>
      <div className={s.frame}>
        <div className={s.editorial}>
          {/* Art-directed illustration, separate from the live dental model. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={folder+'/portrait.webp'} width="860" height="1147" alt="" loading="lazy" decoding="async" className={s.portrait}/>
          <div className={s.titles}>
            <p className={s.kicker}>{c.technique}</p>
            <h2 id="smile-study-title">{c.title[0]} <em>{c.title[1]}</em></h2>
          </div>
        </div>
        <div className={s.studio}>
          <div className={s.toolbar}>
            <span className={s.identifier}><i aria-hidden="true"/>{staticView ? c.static : c.live}<span className={s.hairline} aria-hidden="true"/>{c.region}</span>
            {manual && <p className={s.orbitHint} id="smile-study-orbit" aria-hidden={!orbitReady}>{c.orbitHint}</p>}
            {!manual && <button type="button" className={s.compare} aria-pressed={compare} onClick={toggleCompare} data-veneer-compare="">
              {compare ? <X size={15} aria-hidden="true"/> : <Columns2 size={15} aria-hidden="true"/>}{compare ? c.close : c.compare}
            </button>}
          </div>
          <div className={s.viewport}>
            {state !== 'ready' && <div className={s.still} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={folder+poster} alt="" width="1400" height="545" loading="lazy"/>
              {showSplit && <div style={{clipPath:'inset(0 0 0 '+split*100+'%)'}}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={folder+'/after.webp'} alt="" width="1400" height="545"/>
              </div>}
            </div>}
            <canvas ref={canvas} className={s.canvas} data-ready={state === 'ready'}
              role={orbitReady ? 'application' : 'img'} aria-label={c.model} tabIndex={orbitReady ? 0 : undefined}
              aria-describedby={orbitReady ? 'smile-study-orbit' : undefined}
              aria-keyshortcuts={orbitReady ? 'ArrowLeft ArrowRight' : undefined}/>
            {showSplit && <div className={s.splitLayer} style={{'--split':(split*100)+'%'} as CSSProperties}>
              <span className={s.before}>{c.before}</span><span className={s.after}>{c.after}</span>
              <span className={s.divider} aria-hidden="true"><b>‹ ›</b></span>
              <input type="range" min="0" max="100" step="1" value={Math.round(100*split)} aria-label={c.divider} data-veneer-split=""
                onChange={event => { const val = Number(event.currentTarget.value)/100; setSplit(val); timeline.current?.compare(val); }}/>
            </div>}
          </div>
          <div className={s.caption}>
            <div className={s.chapterName}><span aria-hidden="true">{String(stage+1).padStart(2,'0')} / 05</span><h3>{name}</h3></div>
            <p>{description}</p>
          </div>
        </div>
        <div className={s.controls}>
          <div className={s.playSlot}>
            {manual || (!staticView && mode !== 'controlled') ? <button type="button" className={s.play}
              disabled={manual && (props.disabled || state === 'disabled' || state === 'loading')} onClick={() => playing ? timeline.current?.pause() : timeline.current?.play()} data-veneer-play="">
              {playing ? <Pause size={15} fill="currentColor" aria-hidden="true"/> : atEnd ? <RotateCcw size={15} aria-hidden="true"/> : <Play size={15} fill="currentColor" aria-hidden="true"/>}
              {playLabel}
            </button> : <span>{c.timeline}</span>}
          </div>
          {manual ? <ol className={s.steps} role="list" aria-label={c.timeline}>{stageElements}</ol>
            : <nav className={s.steps} aria-label={c.timeline}>{stageElements}</nav>}
        </div>
      </div>
      <p className={s.note}>{c.note}</p>
    </div>
  </section>;
}
