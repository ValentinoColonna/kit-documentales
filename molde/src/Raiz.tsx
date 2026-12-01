import React from 'react';
import {Composition} from 'remotion';
import {Documental} from './Documental';
import E from './eventos.json';

export const Raiz: React.FC = () => (
  <Composition id="Documental" component={Documental} durationInFrames={Math.ceil(E.duracion * 30)} fps={30} width={1920} height={1080} />
);
