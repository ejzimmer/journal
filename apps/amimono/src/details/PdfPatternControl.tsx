import { useStorageContext } from 'shared/FirebaseContext';
import { useLinkedPdf } from '../pdfPatterns/useLinkedPdf';
import { Project, PROJECTS_KEY } from '../projects/types';
import { PdfFilePicker } from './PdfFilePicker';
import { PdfPatternOverlay } from './PdfPatternOverlay';

type PdfPatternControlProps = {
  project: Project;
};

// The PDF's name syncs with the project, but each device keeps its own copy
// of the file, so a PDF added on one device has to be linked on the others.
export function PdfPatternControl({ project }: PdfPatternControlProps) {
  const { setValue } = useStorageContext();
  const { file, linkFile } = useLinkedPdf(project.id);
  const fileName = project.pattern?.pdfFileName;

  const addFile = async (newFile: File) => {
    await linkFile(newFile);
    setValue(`${PROJECTS_KEY}/${project.id}/pattern/pdfFileName`, newFile.name);
  };

  if (file === undefined) return null;
  if (file && fileName) {
    return (
      <PdfPatternOverlay
        projectId={project.id}
        file={file}
        fileName={fileName}
      />
    );
  }
  return (
    <PdfFilePicker
      label={fileName ? `Link ${fileName} on this device` : 'Add PDF pattern'}
      onPick={addFile}
    />
  );
}
