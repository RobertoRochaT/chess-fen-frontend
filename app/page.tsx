'use client';

import { useState, useEffect } from 'react';
import { Chess } from 'chess.js';
import Win98Window from '@/components/Win98Window';
import ChessBoard from '@/components/ChessBoard';
import ImageUploadPanel from '@/components/ImageUploadPanel';
import EngineInfoPanel from '@/components/EngineInfoPanel';
import { initStockfish, getBestMove, type EngineResult } from '@/lib/chessEngine';

// FEN inicial: posición inicial del juego
const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export default function Home() {
  const [chess, setChess] = useState<Chess | null>(null);
  const [fen, setFen] = useState(INITIAL_FEN);
  const [engineResult, setEngineResult] = useState<EngineResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Ready - Upload a chess board image');
  const [error, setError] = useState('');
  const [engineReady, setEngineReady] = useState(false);
  const [highlightedSquares, setHighlightedSquares] = useState<string[]>([]);
  const [piecesDetected, setPiecesDetected] = useState<number>(0);

  // Inicializar chess.js y Stockfish
  useEffect(() => {
    const game = new Chess(INITIAL_FEN);
    setChess(game);
    
    initStockfish((ready) => {
      setEngineReady(ready);
      if (ready) {
        setStatusMessage('Stockfish engine ready');
      } else {
        setStatusMessage('Error: Stockfish engine failed to load');
      }
    });
  }, []);

  const handleImageAnalyzed = (receivedFen: string, pieces: number) => {
    // Cargar directamente lo que regresa el backend sin validación
    setFen(receivedFen);
    setPiecesDetected(pieces);
    setError('');
    setStatusMessage(`Board detected! ${pieces} pieces found`);
    setEngineResult(null);
    setHighlightedSquares([]);
    setIsUploading(false);
    
    // Intentar crear instancia de chess.js solo para movimientos manuales
    try {
      const newChess = new Chess(receivedFen);
      setChess(newChess);
    } catch {
      // Si falla, crear una instancia vacía para que no rompa la UI
      const fallbackChess = new Chess();
      setChess(fallbackChess);
    }
  };

  const handleAnalyzePosition = async () => {
    if (!chess || !engineReady) {
      setError('Engine not ready');
      return;
    }

    setIsAnalyzing(true);
    setStatusMessage('Analyzing position...');
    setError('');

    try {
      const result = await getBestMove(fen);
      setEngineResult(result);
      
      if (result.bestMove) {
        const from = result.bestMove.substring(0, 2);
        const to = result.bestMove.substring(2, 4);
        setHighlightedSquares([from, to]);
        setStatusMessage(`Best move: ${result.bestMove} (${result.evaluation})`);
      } else {
        setStatusMessage('No best move found');
      }
    } catch (e: any) {
      setError('Failed to analyze position: ' + e.message);
      setStatusMessage('Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyMove = () => {
    if (!chess || !engineResult?.bestMove) return;

    try {
      const move = chess.move({
        from: engineResult.bestMove.substring(0, 2),
        to: engineResult.bestMove.substring(2, 4),
        promotion: engineResult.bestMove.length > 4 ? engineResult.bestMove[4] : undefined,
      });

      if (move) {
        const newFen = chess.fen();
        setFen(newFen);
        setEngineResult(null);
        setHighlightedSquares([]);
        setStatusMessage(`Move applied: ${move.san}`);
      }
    } catch (e: any) {
      setError('Failed to apply move: ' + e.message);
    }
  };

  const handlePieceDrop = (sourceSquare: string, targetSquare: string): boolean => {
    if (!chess) return false;

    try {
      const move = chess.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q', // Auto-promover a reina
      });

      if (move) {
        const newFen = chess.fen();
        setFen(newFen);
        setStatusMessage(`Move: ${move.san}`);
        setEngineResult(null);
        setHighlightedSquares([]);
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const handleResetBoard = () => {
    const newChess = new Chess(INITIAL_FEN);
    setChess(newChess);
    setFen(INITIAL_FEN);
    setPiecesDetected(32);
    setEngineResult(null);
    setError('');
    setHighlightedSquares([]);
    setStatusMessage('Board reset to initial position');
  };

  const handleFlipBoard = () => {
    setStatusMessage('Board flipped (feature coming soon)');
  };

  if (!chess) {
    return (
      <div className="window" style={{ width: '400px', margin: '100px auto' }}>
        <div className="title-bar">
          <div className="title-bar-text">Loading...</div>
        </div>
        <div className="window-body">
          <p>Initializing Chess FEN Analyzer...</p>
        </div>
      </div>
    );
  }

  const turn = chess.turn() === 'w' ? 'White' : 'Black';
  const isCheck = chess.isCheck();
  const isCheckmate = chess.isCheckmate();
  const isStalemate = chess.isStalemate();

  return (
    <Win98Window title="Chess FEN Analyzer v1.0">
      <div className="menu-bar">
        <div className="menu-item">File</div>
        <div className="menu-item">Options</div>
        <div className="menu-item">Analysis</div>
        <div className="menu-item">Help</div>
      </div>

      <div className="toolbar">
        <button onClick={handleResetBoard} disabled={isAnalyzing}>
          Reset Board
        </button>
        <button onClick={handleFlipBoard} disabled={isAnalyzing}>
          Flip Board
        </button>
        <button onClick={handleAnalyzePosition} disabled={isAnalyzing || !engineReady}>
          {isAnalyzing ? 'Analyzing...' : 'Analyze'}
        </button>
      </div>

      <div className="main-content">
        <div className="panel">
          <ImageUploadPanel
            onImageAnalyzed={handleImageAnalyzed}
            onAnalyze={handleAnalyzePosition}
            onApplyMove={handleApplyMove}
            isAnalyzing={isAnalyzing}
            isUploading={isUploading}
            engineReady={engineReady}
            hasBestMove={!!engineResult?.bestMove}
          />

          <div className="info-section">
            <h3>📊 Board Information</h3>
            <div className="info-line">
              <span className="info-label">Pieces Detected:</span>
              <span>{piecesDetected}</span>
            </div>
            <div className="info-line">
              <span className="info-label">Current FEN:</span>
            </div>
            <textarea
              value={fen}
              readOnly
              rows={2}
              style={{ 
                marginTop: '4px',
                fontSize: '11px',
                background: '#f0f0f0',
                cursor: 'default'
              }}
            />
          </div>

          <EngineInfoPanel
            chess={chess}
            engineResult={engineResult}
            turn={turn}
            isCheck={isCheck}
            isCheckmate={isCheckmate}
            isStalemate={isStalemate}
          />
        </div>

        <div className="panel">
          <ChessBoard
            fen={fen}
            onPieceDrop={() => false}
            highlightedSquares={highlightedSquares}
          />
        </div>
      </div>

      <div className="status-bar">
        <p className="status-bar-field">{statusMessage}</p>
        <p className="status-bar-field">
          Engine: {engineReady ? 'Ready' : 'Loading...'}
        </p>
        <p className="status-bar-field">
          Turn: {turn}
        </p>
      </div>
    </Win98Window>
  );
}
