import { Link, useNavigate } from 'react-router-dom';
import { DeleteWithConfirmation } from 'shared/controls/DeleteWithConfirmation';
import { createPdfPath } from '../navigation/paths';
import { AddPdfButton } from './AddPdfButton';
import { usePatternFiles } from './usePatternFiles';

import './PdfPatternsTab.css';

export function PdfPatternsTab() {
  const { fileNames, addFile, deleteFile } = usePatternFiles();
  const navigate = useNavigate();

  const addAndOpenFile = (file: File) =>
    addFile(file).then(() => navigate(createPdfPath(file.name)));

  return (
    <section className="pdf-patterns" aria-label="PDF patterns">
      <ul>
        {fileNames?.map((name) => (
          <li key={name}>
            <Link to={createPdfPath(name)}>{name.replace(/\.pdf$/i, '')}</Link>
            <DeleteWithConfirmation
              label={`Delete ${name}`}
              onDelete={() => deleteFile(name)}
            />
          </li>
        ))}
      </ul>
      <AddPdfButton onAdd={addAndOpenFile} />
    </section>
  );
}
