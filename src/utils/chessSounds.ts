// Plays real recorded wooden chess board sounds with zero-latency overlap support

class ChessSoundPlayer {
  public enabled = true;
  private moveAudio: HTMLAudioElement | null = null;
  private captureAudio: HTMLAudioElement | null = null;
  private checkAudio: HTMLAudioElement | null = null;

  private ensureLoaded(): void {
    if (typeof Audio === 'undefined') return;
    if (!this.moveAudio) {
      this.moveAudio = new Audio('/sounds/Move.mp3');
      this.captureAudio = new Audio('/sounds/Capture.mp3');
      this.checkAudio = new Audio('/sounds/GenericNotify.mp3');
      this.moveAudio.preload = 'auto';
      this.captureAudio.preload = 'auto';
      this.checkAudio.preload = 'auto';
    }
  }

  private playClip(template: HTMLAudioElement | null, volume = 1.0): void {
    if (!this.enabled || !template) return;
    try {
      const clone = template.cloneNode(true) as HTMLAudioElement;
      clone.volume = volume;
      clone.play().catch(() => {});
    } catch {
      template.currentTime = 0;
      template.volume = volume;
      template.play().catch(() => {});
    }
  }

  playMove(): void {
    this.ensureLoaded();
    this.playClip(this.moveAudio, 1.0);
  }

  playCapture(): void {
    this.ensureLoaded();
    this.playClip(this.captureAudio, 1.0);
  }

  playCheck(): void {
    this.ensureLoaded();
    this.playClip(this.captureAudio, 0.9);
    setTimeout(() => this.playClip(this.checkAudio, 0.65), 40);
  }

  playCastle(): void {
    this.ensureLoaded();
    this.playClip(this.moveAudio, 1.0);
    setTimeout(() => this.playClip(this.moveAudio, 0.95), 95);
  }

  playFromSan(san: string): void {
    if (!san || !this.enabled) return;
    if (san.includes('+') || san.includes('#')) {
      this.playCheck();
    } else if (san === 'O-O' || san === 'O-O-O') {
      this.playCastle();
    } else if (san.includes('x')) {
      this.playCapture();
    } else {
      this.playMove();
    }
  }
}

export const chessSounds = new ChessSoundPlayer();
