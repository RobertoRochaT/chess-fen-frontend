// Wrapper para Stockfish en el navegador usando Web Worker

export interface EngineResult {
  bestMove: string | null;
  evaluation: string;
  pv: string;
  depth: number;
}

let stockfish: Worker | null = null;
let isReady = false;
let messageQueue: Array<(data: string) => void> = [];

export function initStockfish(callback: (ready: boolean) => void) {
  try {
    // Usar Stockfish.js desde node_modules
    stockfish = new Worker('/stockfish.js');
    
    stockfish.onmessage = (event) => {
      const message = event.data;
      
      if (message === 'readyok') {
        isReady = true;
        callback(true);
      }
      
      // Procesar mensajes en cola
      messageQueue.forEach(handler => handler(message));
    };

    stockfish.onerror = (error) => {
      console.error('Stockfish error:', error);
      callback(false);
    };

    // Inicializar engine
    stockfish.postMessage('uci');
    stockfish.postMessage('isready');
    
  } catch (error) {
    console.error('Failed to initialize Stockfish:', error);
    callback(false);
  }
}

export function getBestMove(fen: string, depth: number = 15): Promise<EngineResult> {
  return new Promise((resolve, reject) => {
    if (!stockfish || !isReady) {
      reject(new Error('Stockfish not initialized'));
      return;
    }

    let bestMove: string | null = null;
    let evaluation = '0.0';
    let pv = '';
    let currentDepth = 0;

    const handler = (message: string) => {
      // Parse info messages
      if (message.startsWith('info')) {
        // Extract depth
        const depthMatch = message.match(/depth (\d+)/);
        if (depthMatch) {
          currentDepth = parseInt(depthMatch[1]);
        }

        // Extract score
        const scoreMatch = message.match(/score cp (-?\d+)/);
        const mateMatch = message.match(/score mate (-?\d+)/);
        
        if (scoreMatch) {
          const centipawns = parseInt(scoreMatch[1]);
          evaluation = (centipawns / 100).toFixed(2);
          if (centipawns > 0) evaluation = '+' + evaluation;
        } else if (mateMatch) {
          const mateIn = parseInt(mateMatch[1]);
          evaluation = `M${mateIn}`;
        }

        // Extract principal variation
        const pvMatch = message.match(/pv (.+)$/);
        if (pvMatch) {
          pv = pvMatch[1].split(' ').slice(0, 10).join(' '); // Limit to 10 moves
        }
      }

      // Parse bestmove
      if (message.startsWith('bestmove')) {
        const moveMatch = message.match(/bestmove (\w+)/);
        if (moveMatch) {
          bestMove = moveMatch[1];
        }

        // Remove handler from queue
        const index = messageQueue.indexOf(handler);
        if (index > -1) {
          messageQueue.splice(index, 1);
        }

        resolve({
          bestMove,
          evaluation,
          pv,
          depth: currentDepth,
        });
      }
    };

    messageQueue.push(handler);

    // Send commands to engine
    stockfish.postMessage('ucinewgame');
    stockfish.postMessage(`position fen ${fen}`);
    stockfish.postMessage(`go depth ${depth}`);
  });
}

export function stopAnalysis() {
  if (stockfish && isReady) {
    stockfish.postMessage('stop');
  }
}

export function quitEngine() {
  if (stockfish) {
    stockfish.postMessage('quit');
    stockfish.terminate();
    stockfish = null;
    isReady = false;
  }
}
