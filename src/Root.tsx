import React from 'react';
import {Composition} from 'remotion';
import {PaperBillionsRecreate, paperBillionsMetadata, PAPER_BILLIONS_FRAMES} from './PaperBillionsRecreate';
import {ESTIMATED_DURATIONS} from './paperBillionsData';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PaperBillionsRecreate"
        component={PaperBillionsRecreate}
        durationInFrames={PAPER_BILLIONS_FRAMES}
        fps={25}
        width={1920}
        height={1080}
        calculateMetadata={paperBillionsMetadata}
        defaultProps={{durations: ESTIMATED_DURATIONS}}
      />
    </>
  );
};
