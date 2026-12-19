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
const HL_AT: Record<number, number> = {9: Q.lembah - LINE(9).start};
const WIPE_OVERLAP = 11;

export const Video: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(
      ['700 40px "Baloo 2"', '800 40px "Baloo 2"', '800 40px "Nunito"', '700 40px "Kalam"'].map((s) => document.fonts.load(s)),
    ).then(() => continueRender(handle));
  }, [handle]);

  const st = (n: number) => LINE(n).start;
  const S = [
    {from: 0, to: st(3), el: <SceneHook />, enter: 'cut', exitPush: true},
    {from: st(3), to: st(4), el: <SceneDry off={st(3)} />, enter: 'zoom'},
    {from: st(4), to: st(10) + WIPE_OVERLAP, el: <SceneMap off={st(4)} />, enter: 'cut'},
    {from: st(10), to: st(13), el: <SceneBenefit off={st(10)} />, enter: 'wave', exitPush: true},
    {from: st(13), to: st(14) + WIPE_OVERLAP, el: <SceneNile off={st(13)} />, enter: 'zoom'},
    {from: st(14), to: st(15), el: <SceneTake off={st(14)} />, enter: 'wave'},
    {from: st(15), to: T.total, el: <SceneQuiz off={st(15)} />, enter: 'cut'},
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
          <Caption text={l.text} dur={lineEnd(l.id) - l.start} variant={i} hlAt={HL_AT[l.id]} wf={l.wf} />
        </Sequence>
      ))}
      <Sequence from={0}><Flash at={Q.lembah} amp={0.35} /></Sequence>
      <Sequence from={0}><Flash at={Q.quiz} amp={0.5} /></Sequence>
      <Sequence from={0}><Flash at={0} amp={0.4} /></Sequence>
    </AbsoluteFill>
  );
};
