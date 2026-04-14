import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

const ACCEPTED_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};

const ImageUpload = ({ onImageSelect, imagePreview, onReset }) => {
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        onImageSelect(acceptedFiles[0]);
      }
    },
    [onImageSelect]
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  if (imagePreview) {
    return (
      <div className="upload-preview">
        <div className="preview-container">
          <img src={imagePreview} alt="Uploaded fridge" className="preview-image" />
          <div className="preview-overlay">
            <button className="btn-change-image" onClick={onReset}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
              </svg>
              Change Image
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="upload-section">
      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'dropzone--active' : ''}`}
      >
        <input {...getInputProps()} />
        <div className="dropzone-content">
          <div className="dropzone-icon">
            <svg viewBox="0 0 64 64" fill="none">
              <rect width="64" height="64" rx="16" fill="#f0fdf4" />
              <path
                d="M32 20v16M24 28l8-8 8 8"
                stroke="#10b981"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="16" y="40" width="32" height="4" rx="2" fill="#d1fae5" />
              <path
                d="M20 32c-2.2 0-4 1.8-4 4v2h32v-2c0-2.2-1.8-4-4-4"
                stroke="#10b981"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          {isDragActive ? (
            <p className="dropzone-text">Drop your fridge photo here!</p>
          ) : (
            <>
              <p className="dropzone-text">
                Drag & drop your fridge photo here
              </p>
              <p className="dropzone-subtext">or click to browse</p>
              <p className="dropzone-hint">Supports JPG, PNG, WebP up to 10MB</p>
            </>
          )}
        </div>
      </div>

      {fileRejections.length > 0 && (
        <p className="upload-error">
          {fileRejections[0].errors[0].message}
        </p>
      )}
    </div>
  );
};

export default ImageUpload;
