import { lazy, Suspense } from 'react';
import { useParams } from 'react-router-dom';
import { Loading } from 'shared/loading';
import { PdfPatternsTab } from '../pdfPatterns/PdfPatternsTab';

// pdf.js is large, so it's only loaded once a PDF is opened.
const PdfPatternViewer = lazy(() =>
  import('../pdfPatterns/PdfPatternViewer').then((module) => ({
    default: module.PdfPatternViewer,
  })),
);

export function PdfsRoute() {
  const { fileName } = useParams();

  return fileName ? (
    <Suspense fallback={<Loading stroke="white" />}>
      <PdfPatternViewer key={fileName} fileName={fileName} />
    </Suspense>
  ) : (
    <PdfPatternsTab />
  );
}
