import type { EngineEval } from '../types/chess';

interface PendingEval {
  fen: string;
  sideToMove: 'w' | 'b';
  depth: number;
  resolve: (result: EngineEval) => void;
  reject: (err: Error) => void;
  watchdog?: ReturnType<typeof setTimeout>;
}

export class StockfishEngine {
  private worker: Worker | null = null;
  private isReady = false;
  private readyPromise: Promise<void> | null = null;
  private currentJob: PendingEval | null = null;
  private aborted = false;

  // Buffers for current search
  private pv1: {
    depth: number;
    cp: number | null;
    mate: number | null;
    pv: string[];
  } = { depth: 0, cp: null, mate: null, pv: [] };

  private pv2: {
    depth: number;
    cp: number | null;
    mate: number | null;
    pv: string[];
  } = { depth: 0, cp: null, mate: null, pv: [] };

  async init(): Promise<void> {
    if (this.isReady && this.worker) return;
    if (this.readyPromise) return this.readyPromise;

    this.readyPromise = new Promise((resolve, reject) => {
      try {
        this.worker = new Worker('/stockfish/stockfish-19-lite-single.js');
      } catch (err) {
        reject(new Error(`Failed to start Stockfish worker: ${String(err)}`));
        return;
      }

      const timeout = setTimeout(() => {
        reject(new Error('Stockfish initialization timed out'));
      }, 15000);

      let uciOk = false;

      this.worker.onmessage = (e: MessageEvent<string>) => {
        const line = typeof e.data === 'string' ? e.data.trim() : '';
        if (!line) return;

        if (!this.isReady) {
          if (line === 'uciok' && !uciOk) {
            uciOk = true;
            this.worker?.postMessage('setoption name MultiPV value 2');
            this.worker?.postMessage('setoption name Hash value 32');
            this.worker?.postMessage('isready');
          } else if (line === 'readyok') {
            clearTimeout(timeout);
            this.isReady = true;
            resolve();
          }
          return;
        }

        this.handleEngineLine(line);
      };

      this.worker.onerror = (err) => {
        clearTimeout(timeout);
        const message = err.message || 'Stockfish worker error';
        if (!this.isReady) {
          reject(new Error(message));
        } else if (this.currentJob) {
          const job = this.currentJob;
          this.currentJob = null;
          job.reject(new Error(message));
        }
      };

      this.worker.postMessage('uci');
    });

    return this.readyPromise;
  }

  private handleEngineLine(line: string): void {
    if (!this.currentJob) return;

    if (line.startsWith('info ')) {
      // Parse depth, multipv, score, pv
      const depthMatch = line.match(/\bdepth (\d+)/);
      const multipvMatch = line.match(/\bmultipv (\d+)/);
      const cpMatch = line.match(/\bscore cp (-?\d+)/);
      const mateMatch = line.match(/\bscore mate (-?\d+)/);
      const pvMatch = line.match(/\bpv (.+)$/);

      if (!depthMatch || (!cpMatch && !mateMatch)) return;

      const depth = parseInt(depthMatch[1], 10);
      const multipv = multipvMatch ? parseInt(multipvMatch[1], 10) : 1;
      const sign = this.currentJob.sideToMove === 'w' ? 1 : -1;

      const cp = cpMatch ? parseInt(cpMatch[1], 10) * sign : null;
      const mate = mateMatch ? parseInt(mateMatch[1], 10) * sign : null;
      const pv = pvMatch ? pvMatch[1].trim().split(/\s+/) : [];

      if (multipv === 1) {
        if (depth >= this.pv1.depth) {
          this.pv1 = { depth, cp, mate, pv };
        }
      } else if (multipv === 2) {
        if (depth >= this.pv2.depth) {
          this.pv2 = { depth, cp, mate, pv };
        }
      }
      return;
    }

    if (line.startsWith('bestmove')) {
      const job = this.currentJob;
      this.currentJob = null;
      if (job.watchdog) clearTimeout(job.watchdog);

      if (this.aborted) {
        job.reject(new Error('Analysis aborted'));
        return;
      }

      const parts = line.split(/\s+/);
      const bestMove = parts[1] && parts[1] !== '(none)' ? parts[1] : '';

      job.resolve({
        cp: this.pv1.cp,
        mate: this.pv1.mate,
        bestMove: bestMove || this.pv1.pv[0] || '',
        pv: this.pv1.pv,
        depth: this.pv1.depth || job.depth,
        secondBestCp: this.pv2.cp,
        secondBestMate: this.pv2.mate,
        secondBestMove: this.pv2.pv[0],
      });
    }
  }

  async evaluate(fen: string, depth: number): Promise<EngineEval> {
    await this.init();
    if (!this.worker) throw new Error('Stockfish worker not initialized');

    this.aborted = false;
    this.pv1 = { depth: 0, cp: null, mate: null, pv: [] };
    this.pv2 = { depth: 0, cp: null, mate: null, pv: [] };

    const fenParts = fen.split(' ');
    const sideToMove = fenParts[1] === 'b' ? 'b' : 'w';
    const maxMoveTimeMs = depth >= 17 ? 4500 : depth >= 14 ? 3000 : 2000;

    return new Promise<EngineEval>((resolve, reject) => {
      const watchdog = setTimeout(() => {
        if (this.currentJob?.fen !== fen) return;
        // Ask engine to stop and emit bestmove; if worker is dead, resolve with best PV so far
        this.worker?.postMessage('stop');
        setTimeout(() => {
          if (this.currentJob?.fen === fen) {
            const stuckJob = this.currentJob;
            this.currentJob = null;
            stuckJob.resolve({
              cp: this.pv1.cp ?? 0,
              mate: this.pv1.mate,
              bestMove: this.pv1.pv[0] || '',
              pv: this.pv1.pv,
              depth: this.pv1.depth || depth,
              secondBestCp: this.pv2.cp,
              secondBestMate: this.pv2.mate,
              secondBestMove: this.pv2.pv[0],
            });
            // Recycle worker cleanly for remaining moves
            this.terminate();
          }
        }, 1200);
      }, maxMoveTimeMs + 2000);

      this.currentJob = {
        fen,
        sideToMove,
        depth,
        resolve,
        reject,
        watchdog,
      };
      this.worker!.postMessage(`position fen ${fen}`);
      this.worker!.postMessage(`go depth ${depth} movetime ${maxMoveTimeMs}`);
    });
  }

  stop(): void {
    this.aborted = true;
    if (this.currentJob?.watchdog) {
      clearTimeout(this.currentJob.watchdog);
    }
    this.worker?.postMessage('stop');
  }

  newGame(): void {
    this.worker?.postMessage('ucinewgame');
  }

  terminate(): void {
    this.aborted = true;
    if (this.currentJob) {
      if (this.currentJob.watchdog) {
        clearTimeout(this.currentJob.watchdog);
      }
      this.currentJob.reject(new Error('Engine terminated'));
      this.currentJob = null;
    }
    this.worker?.terminate();
    this.worker = null;
    this.isReady = false;
    this.readyPromise = null;
  }
}
