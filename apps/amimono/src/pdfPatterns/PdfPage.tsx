import { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { useEffect, useRef } from 'react';
import { StepHighlight } from './StepHighlight';
import { StepPosition } from './stepPosition';
import { PageText, PatternStep } from './types';

import './PdfPage.css';

type PdfPageProps = {
  pdf: PDFDocumentProxy;
  pageIndex: number;
  pageText: PageText;
  steps: PatternStep[];
  position?: StepPosition;
  onSelectStep: (stepIndex: number) => void;
};

export function PdfPage({
  pdf,
  pageIndex,
  pageText,
  steps,
  position,
  onSelectStep,
}: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let isCancelled = false;
    let renderTask: RenderTask | undefined;
    pdf.getPage(pageIndex + 1).then((page) => {
      if (isCancelled) return;
      const scale = (canvas.clientWidth * devicePixelRatio) / pageText.width;
      const viewport = page.getViewport({ scale });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      renderTask = page.render({ canvas, viewport });
      // Cancelling a render rejects its promise.
      renderTask.promise.catch(() => {});
    });
    return () => {
      isCancelled = true;
      renderTask?.cancel();
    };
  }, [pdf, pageIndex, pageText.width]);

  return (
    <div
      className="pdf-page"
      style={{ aspectRatio: `${pageText.width} / ${pageText.height}` }}
    >
      <canvas ref={canvasRef} aria-label={`Page ${pageIndex + 1}`} />
      {steps.map(
        (step, stepIndex) =>
          step.pageIndex === pageIndex && (
            <StepHighlight
              key={stepIndex}
              step={step}
              pageText={pageText}
              currentRow={
                position?.stepIndex === stepIndex ? position.row : undefined
              }
              onSelect={() => onSelectStep(stepIndex)}
            />
          ),
      )}
    </div>
  );
}
