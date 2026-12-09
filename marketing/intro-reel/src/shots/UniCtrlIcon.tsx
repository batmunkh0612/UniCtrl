import React from 'react';
import {Img, staticFile} from 'remotion';

// The app icon (glass keycap with a cursor crossing between two screens), cut tight to its tile by
// src/apps/res/make_icons.py.
export const UniCtrlIcon: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <Img src={staticFile('brand/unictrl-icon.png')} style={{width: size, height: size, display: 'block', ...style}} />
);
