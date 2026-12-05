import './UploadError.css';

type UploadErrorProps = {
  message: string;
};

export function UploadError({ message }: UploadErrorProps) {
  return (
    <p className="upload-error" role="alert">
      {message}
    </p>
  );
}
