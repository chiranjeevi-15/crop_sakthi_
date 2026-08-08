import { useState, useRef } from 'react';
import { Upload, Camera, X, Image } from 'lucide-react';
import './ImageUploader.css';

export default function ImageUploader({ onImageSelect, selectedImage }) {
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  function handleFile(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('File too large. Maximum size is 10MB.');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
    onImageSelect(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  }

  function handleDragOver(e) {
    e.preventDefault();
    setDragActive(true);
  }

  function clearImage() {
    setPreview(null);
    onImageSelect(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div className="image-uploader">
      {preview ? (
        <div className="image-preview-container">
          <img src={preview} alt="Uploaded leaf" className="image-preview" />
          <button className="image-clear-btn" onClick={clearImage} aria-label="Remove image">
            <X size={16} />
          </button>
          <div className="image-preview-overlay">
            <Image size={16} />
            <span>Image ready for analysis</span>
          </div>
        </div>
      ) : (
        <div
          className={`image-dropzone ${dragActive ? 'active' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={() => setDragActive(false)}
          onClick={() => inputRef.current?.click()}
        >
          <div className="image-dropzone-icon">
            <Upload size={32} />
          </div>
          <h4>Upload Crop/Leaf Image</h4>
          <p>Drag & drop an image here, or click to browse</p>
          <div className="image-dropzone-formats">
            <span>JPG, PNG, WebP • Max 10MB</span>
          </div>
          <div className="image-dropzone-actions">
            <button className="btn btn-primary btn-sm" type="button">
              <Upload size={14} /> Choose File
            </button>
            <button className="btn btn-secondary btn-sm" type="button"
              onClick={(e) => {
                e.stopPropagation();
                // Camera would be triggered on mobile
                inputRef.current?.click();
              }}>
              <Camera size={14} /> Camera
            </button>
          </div>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={e => handleFile(e.target.files[0])}
        style={{ display: 'none' }}
      />
    </div>
  );
}
