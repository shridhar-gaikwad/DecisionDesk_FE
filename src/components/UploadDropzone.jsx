import { useRef, useState } from 'react';

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

/**
 * File picker + drag and drop for one PDF. Runs the cheap checks (type, size) in the browser
 * so the admin gets instant feedback; the backend still validates everything (pages, content, limits).
 */
export default function UploadDropzone({ disabled, uploading, onFile, onReject }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const accept = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      onReject(`${file.name} is not a PDF file. Only PDF files can be uploaded.`);
      return;
    }
    if (file.size === 0) {
      onReject(`${file.name} is empty.`);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      onReject(`${file.name} is ${(file.size / (1024 * 1024)).toFixed(1)} MB; the limit is 10 MB.`);
      return;
    }
    onFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const files = event.dataTransfer.files;
    if (files.length > 1) {
      onReject('Upload one PDF at a time.');
      return;
    }
    accept(files[0]);
  };

  const handleChange = (event) => {
    accept(event.target.files[0]);
    event.target.value = ''; // allow choosing the same file again after an error
  };

  const className = ['dropzone', dragging && 'dropzone-active', disabled && 'dropzone-disabled']
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={className}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input ref={inputRef} type="file" accept="application/pdf,.pdf" hidden onChange={handleChange} />
      {uploading ? (
        <p>Uploading and checking the PDF…</p>
      ) : (
        <>
          <p>
            Drag a PDF here or{' '}
            <button type="button" className="link" disabled={disabled} onClick={() => inputRef.current?.click()}>
              choose a file
            </button>
          </p>
          <p className="muted small">PDF only · up to 10 MB · up to 20 pages</p>
        </>
      )}
    </div>
  );
}
