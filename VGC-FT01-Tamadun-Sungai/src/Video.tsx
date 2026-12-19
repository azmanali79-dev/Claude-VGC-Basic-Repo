import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender} from 'remotion';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import '@fontsource/nunito/800.css';
import '@fontsource/kalam/700.css';
import T from './timeline.json';
import {Caption, Defs, Flash, LINE, lineEnd, Q} from './lib';
import {SceneBenefit, SceneDry, SceneHook, SceneMap, SceneNile, SceneQuiz, SceneTake} from './scenes';
import {Scene} from './lib';

// Baris yang teksnya sudah dipaparkan oleh grafik (elak dua teks bersaing)
const HIDE_CAPTION = new Set([5, 6, 7, 8, 15]);
// Highlighter baris 9 ditunda ke slam "lembah sungai"
const HL_AT: Record<number, number> = {9: Q.lembah - 472};
const WIPE_OVERLAP = 11;

export const Video: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(
      ['700 40px "Baloo 2"', '800 40px "Baloo 2"', '800 40px "Nunito"', '700 40px "Kalam"'].map((s) => document.fonts.load(s)),
    ).then(() => continueRender(handle));
  }, [handle]);

  const S = [
    {from: 0, to: 136, el: <SceneHook />, enter: 'cut', exitPush: true},
    {from: 136, to: 208, el: <SceneDry off={136} />, enter: 'zoom'},
    {from: 208, to: 544 + WIPE_OVERLAP, el: <SceneMap off={208} />, enter: 'cut'},
    {from: 544, to: 728, el: <SceneBenefit off={544} />, enter: 'wave', exitPush: true},
    {from: 728, to: 816 + WIPE_OVERLAP, el: <SceneNile off={728} />, enter: 'zoom'},
    {from: 816, to: 880, el: <SceneTake off={816} />, enter: 'wave'},
    {from: 880, to: T.total, el: <SceneQuiz off={880} />, enter: 'cut'},
  ] as const;

  return (
    <AbsoluteFill style={{background: '#FBF1DC'}}>
      <Defs />
      {S.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.to - s.from}>
          <Scene dur={s.to - s.from} enter={s.enter} exitPush={'exitPush' in s ? s.exitPush : false}>
            {s.el}
          </Scene>
        </Sequence>
      ))}
      {T.lines.filter((l) => !HIDE_CAPTION.has(l.id)).map((l, i) => (
        <Sequence key={l.id} from={l.start} durationInFrames={lineEnd(l.id) - l.start}>
          <Caption text={l.text} dur={lineEnd(l.id) - l.start} variant={i} hlAt={HL_AT[l.id]} />
        </Sequence>
      ))}
      <Sequence from={0}><Flash at={Q.lembah} amp={0.35} /></Sequence>
      <Sequence from={0}><Flash at={Q.quiz} amp={0.5} /></Sequence>
      <Sequence from={0}><Flash at={0} amp={0.4} /></Sequence>
    </AbsoluteFill>
  );
};
