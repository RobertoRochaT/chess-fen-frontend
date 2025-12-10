'use client';

import { useRef, useState } from 'react';

interface ImageUploadPanelProps {
  onImageAnalyzed: (fen: string, piecesDetected: number) => void;
  onAnalyze: () => void;
  onApplyMove: () => void;
  isAnalyzing: boolean;
  engineReady: boolean;
  hasBestMove: boolean;
  isUploading: boolean;
}

// Backend options
const BACKENDS = {
  DYNAMIC_CHESS: {
    name: 'Dynamic Chess Board',
    url: 'http://localhost:8000',
    description: 'YOLO-based detection'
  },
  LIVECHESS2FEN: {
    name: 'LiveChess2FEN',
    url: 'http://localhost:8001',
    description: 'ONNX ML model'
  },
  TENSORFLOW_CHESSBOT: {
    name: 'TensorFlow Chessbot',
    url: 'http://localhost:8002',
    description: 'TensorFlow CNN model'
  }
} as const;

type BackendKey = keyof typeof BACKENDS;

export default function ImageUploadPanel({
  onImageAnalyzed,
  onAnalyze,
  onApplyMove,
  isAnalyzing,
  engineReady,
  hasBestMove,
  isUploading,
}: ImageUploadPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string>('');
  const [whitePosition, setWhitePosition] = useState<string>('bottom');
  const [selectedBackend, setSelectedBackend] = useState<BackendKey>('TENSORFLOW_CHESSBOT');

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    // Crear preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Enviar al backend con la posición de las blancas
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('white_position', whitePosition);

    const backendUrl = BACKENDS[selectedBackend].url;

    try {
      const response = await fetch(`${backendUrl}/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success && data.fen) {
        onImageAnalyzed(data.fen, data.pieces_detected || 0);
      } else {
        setError(data.error || data.message || 'Failed to analyze image');
      }
    } catch (err: any) {
      setError(`Error connecting to ${BACKENDS[selectedBackend].name}: ${err.message}`);
      console.error('Upload error:', err);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="info-section">
      <h3>📷 Upload Chess Board Image</h3>
      
      <div style={{ marginBottom: '12px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>
          Detection Backend:
        </label>
        <select 
          value={selectedBackend} 
          onChange={(e) => setSelectedBackend(e.target.value as BackendKey)}
          style={{ 
            width: '100%', 
            padding: '4px',
            fontFamily: 'MS Sans Serif, sans-serif',
            marginBottom: '4px'
          }}
        >
          {Object.entries(BACKENDS).map(([key, backend]) => (
            <option key={key} value={key}>
              {backend.name} - {backend.description}
            </option>
          ))}
        </select>
        <div style={{ 
          fontSize: '11px', 
          color: '#666',
          fontStyle: 'italic'
        }}>
          Port: {BACKENDS[selectedBackend].url.split(':')[2]}
        </div>
      </div>
      
      <div style={{ marginBottom: '12px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>
          White Pieces Position:
        </label>
        <select 
          value={whitePosition} 
          onChange={(e) => setWhitePosition(e.target.value)}
          style={{ 
            width: '100%', 
            padding: '4px',
            fontFamily: 'MS Sans Serif, sans-serif'
          }}
        >
          <option value="bottom">Bottom (Default)</option>
          <option value="top">Top</option>
          <option value="left">Left</option>
          <option value="right">Right</option>
        </select>
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
      
      {previewUrl && (
        <div style={{ marginBottom: '12px', textAlign: 'center' }}>
          <img 
            src={previewUrl} 
            alt="Chess board preview" 
            style={{ 
              maxWidth: '100%', 
              height: 'auto', 
              maxHeight: '200px',
              border: '2px solid #808080'
            }} 
          />
        </div>
      )}

      {error && (
        <div style={{ 
          color: 'red', 
          fontSize: '12px', 
          marginBottom: '8px',
          padding: '4px',
          background: '#ffe0e0',
          border: '1px solid red'
        }}>
          {error}
        </div>
      )}
      
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button onClick={handleButtonClick} disabled={isUploading}>
          {isUploading ? 'Uploading...' : '📂 Select Image'}
        </button>
        <button onClick={onAnalyze} disabled={!engineReady || isAnalyzing}>
          {isAnalyzing ? 'Analyzing...' : '🔍 Best Move'}
        </button>
        <button onClick={onApplyMove} disabled={!hasBestMove || isAnalyzing}>
          ▶️ Apply Move
        </button>
      </div>
    </div>
  );
}
