import { getDocument, GlobalWorkerOptions, PDFDocumentProxy } from 'pdfjs-dist';
import { TextItem } from 'pdfjs-dist/types/src/display/api';
import { PageText } from './types';

GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export function loadPdfDocument(file: File) {
  return file
    .arrayBuffer()
    .then((buffer) => getDocument({ data: new Uint8Array(buffer) }).promise);
}

function isTextItem(item: object): item is TextItem {
  return 'str' in item;
}

// pdf.js measures from the bottom-left corner and places text by its
// baseline; the top is estimated from the font height.
async function readPageText(
  pdf: PDFDocumentProxy,
  pageNumber: number,
): Promise<PageText> {
  const page = await pdf.getPage(pageNumber);
  const { width, height } = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  return {
    width,
    height,
    items: content.items.filter(isTextItem).map((item) => {
      const [, , , , x, baseline] = item.transform;
      return {
        text: item.str,
        left: x,
        top: height - baseline - item.height * 0.8,
        width: item.width,
        height: item.height,
      };
    }),
  };
}

export function readPdfText(pdf: PDFDocumentProxy) {
  return Promise.all(
    Array.from({ length: pdf.numPages }, (_, index) =>
      readPageText(pdf, index + 1),
    ),
  );
}
