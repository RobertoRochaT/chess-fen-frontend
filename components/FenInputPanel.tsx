interface FenInputPanelProps {
  fenInput: string;
  onFenInputChange: (fen: string) => void;
  onLoadFen: () => void;
  onAnalyze: () => void;
  onApplyMove: () => void;
  isAnalyzing: boolean;
  engineReady: boolean;
  hasBestMove: boolean;
}

export default function FenInputPanel({
  fenInput,
  onFenInputChange,
  onLoadFen,
  onAnalyze,
  onApplyMove,
  isAnalyzing,
  engineReady,
  hasBestMove,
}: FenInputPanelProps) {
  return (
    <div className="info-section">
      <h3>📝 FEN Input</h3>
      
      <div className="field-row-stacked">
        <label htmlFor="fen-input">FEN Notation:</label>
        <textarea
          id="fen-input"
          value={fenInput}
          onChange={(e) => onFenInputChange(e.target.value)}
          rows={3}
          placeholder="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        />
      </div>

      <div className="button-group">
        <button onClick={onLoadFen} disabled={isAnalyzing}>
          📁 Cargar FEN
        </button>
      </div>

      <hr style={{ margin: '16px 0', borderColor: '#808080' }} />

      <h3>⚙️ Engine Controls</h3>
      
      <div className="button-group">
        <button
          onClick={onAnalyze}
          disabled={isAnalyzing || !engineReady}
          style={{ width: '100%' }}
        >
          {isAnalyzing ? '⏳ Analizando...' : '🔍 Mejor jugada'}
        </button>
        
        <button
          onClick={onApplyMove}
          disabled={isAnalyzing || !hasBestMove}
          style={{ width: '100%' }}
        >
          ✅ Aplicar jugada
        </button>
      </div>

      {!engineReady && (
        <div style={{ marginTop: '12px', color: '#808080', fontSize: '12px' }}>
          Cargando motor Stockfish...
        </div>
      )}
    </div>
  );
}
