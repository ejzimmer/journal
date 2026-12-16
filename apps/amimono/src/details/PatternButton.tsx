import { ProjectPattern } from '../projects/types';
import { PdfPatternOverlay } from './PdfPatternOverlay';
import { WrittenPatternOverlay } from './WrittenPatternOverlay';

type PatternButtonProps = {
  projectId: string;
  pattern?: ProjectPattern;
  // undefined until this device's storage has been checked for the PDF
  pdfFile?: File | null;
};

export function PatternButton({
  projectId,
  pattern,
  pdfFile,
}: PatternButtonProps) {
  if (pdfFile === undefined) return null;
  if (pdfFile && pattern?.pdfFileName) {
    return (
      <PdfPatternOverlay
        projectId={projectId}
        file={pdfFile}
        fileName={pattern.pdfFileName}
      />
    );
  }
  if (pattern?.customPatternId) {
    return (
      <WrittenPatternOverlay
        projectId={projectId}
        patternId={pattern.customPatternId}
      />
    );
  }
  return null;
}
