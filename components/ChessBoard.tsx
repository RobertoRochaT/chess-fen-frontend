'use client';

interface ChessBoardProps {
  fen: string;
  onPieceDrop: (sourceSquare: string, targetSquare: string) => boolean;
  highlightedSquares: string[];
}

// Mapeo de piezas FEN a símbolos Unicode
const PIECE_SYMBOLS: { [key: string]: string } = {
  'p': '♟︎', 'n': '♞', 'b': '♝', 'r': '♜', 'q': '♛', 'k': '♚',
  'P': '♙', 'N': '♘', 'B': '♗', 'R': '♖', 'Q': '♕', 'K': '♔',
};

export default function ChessBoard({ 
  fen, 
  highlightedSquares 
}: ChessBoardProps) {
  // Parsear el FEN para obtener la posición del tablero
  const parseFen = (fenString: string) => {
    const board: (string | null)[][] = [];
    const rows = fenString.split(' ')[0].split('/');
    
    rows.forEach(row => {
      const boardRow: (string | null)[] = [];
      for (let char of row) {
        if (isNaN(parseInt(char))) {
          // Es una pieza
          boardRow.push(char);
        } else {
          // Es un número, agregar casillas vacías
          const emptySquares = parseInt(char);
          for (let i = 0; i < emptySquares; i++) {
            boardRow.push(null);
          }
        }
      }
      board.push(boardRow);
    });
    
    return board;
  };

  const board = parseFen(fen);
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  return (
    <div className="chessboard-container">
      <div className="custom-chessboard">
        {board.map((row, rankIndex) =>
          row.map((piece, fileIndex) => {
            const square = `${files[fileIndex]}${ranks[rankIndex]}`;
            const isLight = (rankIndex + fileIndex) % 2 === 0;
            const isHighlighted = highlightedSquares.includes(square);
            
            return (
              <div
                key={square}
                className={`chess-square ${isLight ? 'light' : 'dark'} ${
                  isHighlighted ? 'highlight' : ''
                }`}
              >
                {piece && (
                  <span 
                    className={`chess-piece ${piece === piece.toLowerCase() ? 'black' : 'white'}`}
                  >
                    {PIECE_SYMBOLS[piece]}
                  </span>
                )}
                {rankIndex === 7 && (
                  <span className="coordinate file">{files[fileIndex]}</span>
                )}
                {fileIndex === 0 && (
                  <span className="coordinate rank">{ranks[rankIndex]}</span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
