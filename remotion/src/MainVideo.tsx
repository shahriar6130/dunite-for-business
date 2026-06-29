import React from "react";
import { AbsoluteFill } from "remotion";
import {
  TransitionSeries,
  linearTiming,
  springTiming,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import { slide } from "@remotion/transitions/slide";

import { PersistentBackground } from "./components/PersistentBackground";
import { Scene1Intro } from "./scenes/Scene1Intro";
import { Scene2Dashboard } from "./scenes/Scene2Dashboard";
import { Scene3Mobile } from "./scenes/Scene3Mobile";
import { Scene4Branding } from "./scenes/Scene4Branding";
import { Scene5CTA } from "./scenes/Scene5CTA";

const D1 = 130;
const D2 = 190;
const D3 = 180;
const D4 = 200;
const D5 = 170;
const T = 22;

export const TOTAL_FRAMES = D1 + D2 + D3 + D4 + D5 - T * 4;

export const MainVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      <PersistentBackground />
      <AbsoluteFill>
        <TransitionSeries>
          <TransitionSeries.Sequence durationInFrames={D1}>
            <Scene1Intro />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={fade()}
            timing={linearTiming({ durationInFrames: T })}
          />
          <TransitionSeries.Sequence durationInFrames={D2}>
            <Scene2Dashboard />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={slide({ direction: "from-right" })}
            timing={springTiming({ config: { damping: 200 }, durationInFrames: T })}
          />
          <TransitionSeries.Sequence durationInFrames={D3}>
            <Scene3Mobile />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={wipe({ direction: "from-bottom" })}
            timing={springTiming({ config: { damping: 200 }, durationInFrames: T })}
          />
          <TransitionSeries.Sequence durationInFrames={D4}>
            <Scene4Branding />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={fade()}
            timing={linearTiming({ durationInFrames: T })}
          />
          <TransitionSeries.Sequence durationInFrames={D5}>
            <Scene5CTA />
          </TransitionSeries.Sequence>
        </TransitionSeries>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
