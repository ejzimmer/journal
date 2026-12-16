import { lazy, Suspense } from 'react';
import { IconButton } from 'shared/controls/IconButton';
import { ModalDialog } from 'shared/controls/ModalDialog';
import { Loading } from 'shared/loading';
import { PdfIcon } from '../icons/PdfIcon';
import { useStoredFlag } from '../storage/useStoredFlag';

import './PdfPatternOverlay.css';

// pdf.js is large, so it's only loaded once a PDF is opened.
const PdfPatternViewer = lazy(() =>
  import('../pdfPatterns/PdfPatternViewer').then((module) => ({
    default: module.PdfPatternViewer,
  })),
);

type PdfPatternOverlayProps = {
  projectId: string;
  file: File;
  fileName: string;
};

export function PdfPatternOverlay({
  projectId,
  file,
  fileName,
}: PdfPatternOverlayProps) {
  const [isOpen, setIsOpen] = useStoredFlag(`pdfPattern:${projectId}:open`);

  return (
    <>
      <IconButton
        className="card-control pdf-pattern-control"
        label="Show PDF pattern"
        onClick={() => setIsOpen(true)}
      >
        <PdfIcon width="17" />
      </IconButton>
      {isOpen && (
        <ModalDialog
          isOpen
          onCancel={() => setIsOpen(false)}
          className="pdf-pattern-overlay"
        >
          <h2>{fileName.replace(/\.pdf$/i, '')}</h2>
          <Suspense fallback={<Loading />}>
            <PdfPatternViewer projectId={projectId} file={file} />
          </Suspense>
        </ModalDialog>
      )}
    </>
  );
}
