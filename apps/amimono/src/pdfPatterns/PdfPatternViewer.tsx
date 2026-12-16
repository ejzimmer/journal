import { useEffect } from 'react';
import { Loading } from 'shared/loading';
import { PdfPage } from './PdfPage';
import { RowControls } from './RowControls';
import { moveToNextRow, moveToPreviousRow } from './stepPosition';
import { useCurrentPdfRow } from './useCurrentPdfRow';
import { usePdfPattern } from './usePdfPattern';

import './PdfPatternViewer.css';

type PdfPatternViewerProps = {
  projectId: string;
  file: File;
};

export function PdfPatternViewer({ projectId, file }: PdfPatternViewerProps) {
  const pattern = usePdfPattern(file);
  const [position, setPosition] = useCurrentPdfRow(projectId);
  const steps = pattern?.steps ?? [];
  const currentStep = position && steps[position.stepIndex];
  const forwardKey = currentStep?.isChartRow ? 'ArrowUp' : 'ArrowDown';
  const backKey = currentStep?.isChartRow ? 'ArrowDown' : 'ArrowUp';

  const moveForward = () =>
    position && currentStep && setPosition(moveToNextRow(position, steps));
  const moveBack = () =>
    position && currentStep && setPosition(moveToPreviousRow(position, steps));

  useEffect(() => {
    const moveWithArrowKeys = (event: KeyboardEvent) => {
      if (event.key === forwardKey) moveForward();
      else if (event.key === backKey) moveBack();
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', moveWithArrowKeys);
    return () => window.removeEventListener('keydown', moveWithArrowKeys);
  });

  if (!pattern) return <Loading />;

  return (
    <div className="pdf-pattern-viewer">
      {pattern.pages.map((page, pageIndex) => (
        <PdfPage
          key={pageIndex}
          pdf={pattern.pdf}
          pageIndex={pageIndex}
          pageText={page}
          steps={steps}
          position={position}
          onSelectStep={(stepIndex) =>
            setPosition({ stepIndex, row: steps[stepIndex].firstRow })
          }
        />
      ))}
      {position && currentStep && (
        <RowControls
          row={position.row}
          isChartRow={currentStep.isChartRow}
          onMoveBack={moveBack}
          onMoveForward={moveForward}
        />
      )}
    </div>
  );
}
