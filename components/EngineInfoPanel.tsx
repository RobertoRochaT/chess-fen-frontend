import { Chess } from 'chess.js';

export interface EngineResult {
  bestMove: string | null;
  evaluation: string;
  pv: string;
  depth: number;
}

interface EngineInfoPanelProps {
  chess: Chess;
  engineResult: EngineResult | null;
  turn: string;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
}

export default function EngineInfoPanel({
  chess,
  engineResult,
  turn,
  isCheck,
  isCheckmate,
  isStalemate,
}: EngineInfoPanelProps) {
  return (
    <>
      <div className="info-section">
        <h3>ℹ️ Position Info</h3>
        
        <div className="info-line">
          <span className="info-label">Turn:</span>
          <span>{turn}</span>
        </div>
        
        <div className="info-line">
          <span className="info-label">FEN:</span>
          <span style={{ fontSize: '10px', wordBreak: 'break-all' }}>
            {chess.fen()}
          </span>
        </div>

        {isCheck && !isCheckmate && (
          <div className="info-line" style={{ color: '#ff0000', fontWeight: 'bold' }}>
            ⚠️ CHECK!
          </div>
        )}

        {isCheckmate && (
          <div className="info-line" style={{ color: '#ff0000', fontWeight: 'bold' }}>
            👑 CHECKMATE!
          </div>
        )}

        {isStalemate && (
          <div className="info-line" style={{ color: '#808080', fontWeight: 'bold' }}>
            🤝 STALEMATE (Draw)
          </div>
        )}
      </div>

      {engineResult && (
        <div className="info-section">
          <h3>🤖 Engine Analysis</h3>
          
          {engineResult.bestMove && (
            <>
              <div className="info-line">
                <span className="info-label">Best Move:</span>
                <span style={{ fontWeight: 'bold', color: '#000080' }}>
                  {engineResult.bestMove}
                </span>
              </div>
              
              <div className="info-line">
                <span className="info-label">Evaluation:</span>
                <span style={{ 
                  fontWeight: 'bold',
                  color: engineResult.evaluation.startsWith('+') ? '#008000' : '#ff0000'
                }}>
                  {engineResult.evaluation}
                </span>
              </div>
              
              <div className="info-line">
                <span className="info-label">Depth:</span>
                <span>{engineResult.depth}</span>
              </div>

              {engineResult.pv && (
                <div className="field-row-stacked" style={{ marginTop: '8px' }}>
                  <span className="info-label">Principal Variation:</span>
                  <span style={{ fontSize: '11px', fontFamily: 'Courier New' }}>
                    {engineResult.pv}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
