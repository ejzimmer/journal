import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loading } from 'shared/loading';
import { PDFS_PATH } from '../navigation/paths';
import { useStoredState } from '../storage/useStoredState';
import { PdfPage } from './PdfPage';
import { RowControls } from './RowControls';
import { moveToNextRow, moveToPreviousRow, StepPosition } from './stepPosition';
import { usePdfPattern } from './usePdfPattern';

import './PdfPatternViewer.css';

type PdfPatternViewerProps = {
  fileName: string;
};

export function PdfPatternViewer({ fileName }: PdfPatternViewerProps) {
  const pattern = usePdfPattern(fileName);
  const [position, setPosition] = useStoredState<StepPosition>(
    `pdfPattern:${fileName}:position`,
  );
  const steps = pattern?.steps ?? [];

  const moveForward = () =>
    position && setPosition(moveToNextRow(position, steps));
  const moveBack = () =>
    position && setPosition(moveToPreviousRow(position, steps));

  const currentStep = position && steps[position.stepIndex];
  const forwardKey = currentStep?.isChartRow ? 'ArrowUp' : 'ArrowDown';
  const backKey = currentStep?.isChartRow ? 'ArrowDown' : 'ArrowUp';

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

  if (!pattern) return <Loading stroke="white" />;

  return (
    <section className="pdf-pattern-viewer" aria-label={fileName}>
      <Link to={PDFS_PATH} className="back-to-pdfs">
        All PDFs
      </Link>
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
      {currentStep && position && (
        <RowControls
          row={position.row}
          isChartRow={currentStep.isChartRow}
          onMoveBack={moveBack}
          onMoveForward={moveForward}
        />
      )}
    </section>
  );
}
