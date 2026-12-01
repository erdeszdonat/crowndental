import type { VeneerLocale } from '@/lib/veneerI18n';

export type Quality = 'auto' | 'low' | 'medium' | 'high';
export type SceneStatus = 'loading' | 'ready' | 'fallback' | 'reduced' | 'disabled';
export type DirectVeneerAnimationProps = {
  locale?: VeneerLocale;
  mode?: 'manual' | 'scroll' | 'autoplay' | 'controlled';
  progress?: number;
  onProgressChange?: (p: number) => void;
  onSeek?: (p: number) => void;
  quality?: Quality;
  speed?: number;
  duration?: number;
  camera?: { zoom?: number; orbit?: number; elevation?: number };
  mobile?: { quality?: Quality; maxDpr?: number };
  reducedMotion?: 'auto' | 'always' | 'never';
  disabled?: boolean;
  assetBase?: string;
};
