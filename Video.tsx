import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {camAt, makeProjector} from './camera';
import {AUDIO, FPS, LAYOUT, T} from './config';
import {C} from './design';
import {MapScene} from './Scene';
import {Overlay, Popups} from './Overlay';
import {clamp, prog} from './math';

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cam = camAt(t);
  const P = makeProjector(cam);
  // ভূমিকম্পের হালকা কাঁপুনি (৪–৬ ফ্রেম)
  const sh = T.shake; const sk = t >= sh.a && t <= sh.b ? 1 - prog(t, sh.a, sh.b) : 0;
  const shake = `translate(${Math.sin(frame * 2.7) * 9 * sk}px, ${Math.cos(frame * 3.1) * 7 * sk}px)`;
  const fade = clamp((t - T.fade.a) / (T.fade.b - T.fade.a));
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 55%, #135E70 0%, ${C.sea} 55%, #08323D 100%)`, overflow: 'hidden'}}>
      <Audio src={staticFile(AUDIO.voice)} volume={AUDIO.voiceVolume} />
      {AUDIO.music && <Audio src={staticFile(AUDIO.music)} volume={AUDIO.musicVolume} />}
      <AbsoluteFill style={{transform: shake, zIndex: 0, isolation: 'isolate'}}>
        <div style={{position: 'absolute', inset: 0, zIndex: 0, isolation: 'isolate', overflow: 'hidden', transform: 'translateZ(0)'}}>
          <div style={{position: 'absolute', inset: 0, transformOrigin: `${LAYOUT.CX}px ${LAYOUT.CY}px`, transform: `perspective(${LAYOUT.PERSPECTIVE}px) rotateX(${cam.p}deg)`}}>
            <MapScene t={t} P={P} />
          </div>
        </div>
        <div style={{position: 'absolute', inset: 0, zIndex: 1, transform: 'translateZ(0)'}}><Overlay t={t} frame={frame} P={P} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.35) 100%)', pointerEvents: 'none', zIndex: 2}} />
      <AbsoluteFill style={{zIndex: 5, pointerEvents: 'none'}}><Popups t={t} frame={frame} /></AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: fade, pointerEvents: 'none', zIndex: 9}} />
    </AbsoluteFill>
  );
};
