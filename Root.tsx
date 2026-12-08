import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {DURATION, FPS, H, W} from './config';

export const Root: React.FC = () => <Composition id="BDMap" component={Video} durationInFrames={DURATION} fps={FPS} width={W} height={H} />;
