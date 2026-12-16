import { PDFDocumentProxy } from 'pdfjs-dist';
import { useEffect, useState } from 'react';
import { findPatternSteps } from './findPatternSteps';
import { loadPdfDocument, readPdfText } from './loadPdfDocument';
import { PageText, PatternStep } from './types';

export type PdfPattern = {
  pdf: PDFDocumentProxy;
  pages: PageText[];
  steps: PatternStep[];
};

export function usePdfPattern(file: File) {
  const [pattern, setPattern] = useState<PdfPattern>();

  useEffect(() => {
    let isCurrent = true;
    const loadingPdf = loadPdfDocument(file);
    loadingPdf
      .then(async (pdf) => {
        const pages = await readPdfText(pdf);
        if (isCurrent) {
          setPattern({ pdf, pages, steps: findPatternSteps(pages) });
        }
      })
      // Destroying the PDF rejects any reads still in progress.
      .catch((error) => {
        if (isCurrent) throw error;
      });
    return () => {
      isCurrent = false;
      loadingPdf.then((pdf) => pdf.loadingTask.destroy());
    };
  }, [file]);

  return pattern;
}
