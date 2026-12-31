import type { ComponentType } from 'react';
import { AloFontGaShape, AloFontMaShape, AloFontPaShape } from './shapes/alo-font-shape';
import { CheckShape } from './shapes/check-shape';
import { DeckShape } from './shapes/deck-shape';
import { FaceNegativeShape, FaceNeutralShape, FaceNoShape, FacePositiveShape, FaceYesShape } from './shapes/face-shape';
import { FlameShape } from './shapes/flame-shape';
import { GlobeShape } from './shapes/globe-shape';
import { HeartShape } from './shapes/heart-shape';
import { HelpShape } from './shapes/help-shape';
import { MoonShape } from './shapes/moon-shape';
import { PointDownShape } from './shapes/point-down-shape';
import { PointRightShape } from './shapes/point-right-shape';
import { ResetShape } from './shapes/reset-shape';
import { ShareShape } from './shapes/share-shape';
import { SunShape } from './shapes/sun-shape';
import { TileShape } from './shapes/tile-shape';
import { XShape } from './shapes/x-shape';
import './style.scss';
import type { IconName } from './types';

const shapes: Record<IconName, ComponentType> = {
  check: CheckShape,
  deck: DeckShape,
  'face-negative': FaceNegativeShape,
  'face-neutral': FaceNeutralShape,
  'face-no': FaceNoShape,
  'face-positive': FacePositiveShape,
  'face-yes': FaceYesShape,
  flame: FlameShape,
  globe: GlobeShape,
  heart: HeartShape,
  help: HelpShape,
  moon: MoonShape,
  'point-down': PointDownShape,
  'point-right': PointRightShape,
  reset: ResetShape,
  share: ShareShape,
  sun: SunShape,
  tile: TileShape,
  x: XShape,

  // Temporary Alo font in development.
  'alo-font-pa': AloFontPaShape,
  'alo-font-ma': AloFontMaShape,
  'alo-font-ga': AloFontGaShape,
};

export const Icon = ({ name }: { name: IconName }) => {
  const Shape = shapes[name];

  return (
    <svg className="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none">
      {Shape && <Shape />}
    </svg>
  );
};
