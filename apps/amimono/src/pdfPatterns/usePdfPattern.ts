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
    loadPdfDocument(file).then(async (pdf) => {
      const pages = await readPdfText(pdf);
      if (isCurrent) {
        setPattern({ pdf, pages, steps: findPatternSteps(pages) });
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [file]);

  return pattern;
}
