import { useStorageContext } from 'shared/FirebaseContext';
import { LinkedPdf } from '../pdfPatterns/useLinkedPdf';
import { Project, PROJECTS_KEY } from '../projects/types';
import { PdfFilePicker } from './PdfFilePicker';

type PdfPatternControlProps = {
  project: Project;
  pdf: LinkedPdf;
};

// The PDF's name syncs with the project, but each device keeps its own copy
// of the file, so a PDF added on one device has to be linked on the others.
export function PdfPatternControl({ project, pdf }: PdfPatternControlProps) {
  const { setValue } = useStorageContext();
  const fileName = project.pattern?.pdfFileName;

  const addFile = async (newFile: File) => {
    await pdf.linkFile(newFile);
    setValue(`${PROJECTS_KEY}/${project.id}/pattern/pdfFileName`, newFile.name);
  };

  if (pdf.file === undefined || (pdf.file && fileName)) return null;

  return (
    <PdfFilePicker
      label={fileName ? `Link ${fileName} on this device` : 'Add PDF pattern'}
      onPick={addFile}
    />
  );
}
