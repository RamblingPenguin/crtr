import { LitElement, html, css } from 'lit';
import { customElement, query, state } from 'lit/decorators.js';


import '@material/web/icon/icon.js';
import '@material/web/fab/fab.js';

@customElement('crtr-qr-scanner')
export class CrtrQrScanner extends LitElement {
  @query('video') private videoEl?: HTMLVideoElement;
  @query('canvas') private canvasEl?: HTMLCanvasElement;
  
  @state() private isActive = false;
  @state() private errorMessage = '';
  
  private stream: MediaStream | null = null;
  private scanLoopId = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private barcodeDetector: any = null;
  private lastFrameTime = 0;

  static styles = [
    
    css`
      :host {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
        max-width: 600px;
        margin: 0 auto;
        border-radius: var(--md-sys-shape-corner-large);
        overflow: hidden;
        background-color: var(--md-sys-color-surface-container);
        font-family: var(--md-sys-typescale-font-family-system);
      }
      .viewfinder-container {
        position: relative;
        width: 100%;
        aspect-ratio: 4/3;
        background-color: #000;
        display: flex;
        justify-content: center;
        align-items: center;
      }
      video {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      canvas {
        display: none;
      }
      .overlay {
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        box-shadow: inset 0 0 0 40px rgba(0, 0, 0, 0.5);
        pointer-events: none;
      }
      .reticle {
        position: absolute;
        width: 60%;
        aspect-ratio: 1/1;
        border: 4px solid var(--md-sys-color-primary);
        border-radius: var(--md-sys-shape-corner-medium);
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        pointer-events: none;
      }
      .controls {
        padding: 32px 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        width: 100%;
      }
      .error {
        color: var(--md-sys-color-error);
        text-align: center;
        font-weight: 500;
        font-size: 0.875rem;
      }
      .hint {
        color: var(--md-sys-color-on-surface-variant);
        text-align: center;
        font-weight: 500;
      }
      /* Massive hitboxes for gloved field hands */
      md-fab {
        --md-fab-container-width: 80px;
        --md-fab-container-height: 80px;
        --md-fab-icon-size: 36px;
      }
    `
  ];

  async connectedCallback() {
    super.connectedCallback();
    if ('BarcodeDetector' in window) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        this.barcodeDetector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
      } catch (e) {
        console.warn('CRTR: Native BarcodeDetector QR code format unsupported', e);
      }
    }
  }

  disconnectedCallback() {
    this.stopCamera();
    super.disconnectedCallback();
  }

  private async toggleCamera() {
    if (this.isActive) {
      this.stopCamera();
    } else {
      await this.startCamera();
    }
  }

  private async startCamera() {
    this.errorMessage = '';
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      this.isActive = true;
      
      // Wait for DOM update
      await this.updateComplete;
      
      if (this.videoEl) {
        this.videoEl.srcObject = this.stream;
        await this.videoEl.play();
        this.lastFrameTime = Date.now();
        this.scanLoop();
      }
    } catch (err) {
      this.errorMessage = 'Camera access denied or device unavailable.';
      console.error('CRTR Scanner Error:', err);
    }
  }

  private stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.videoEl) {
      this.videoEl.srcObject = null;
    }
    cancelAnimationFrame(this.scanLoopId);
    this.isActive = false;
  }

  private async attemptPolyfillScan(video: HTMLVideoElement): Promise<string | null> {
    if (!this.canvasEl) return null;
    
    const ctx = this.canvasEl.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    this.canvasEl.width = video.videoWidth;
    this.canvasEl.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, this.canvasEl.width, this.canvasEl.height);
    
    const imageData = ctx.getImageData(0, 0, this.canvasEl.width, this.canvasEl.height);
    
    try {
      // @ts-ignore: jsQR throws 404 for @types/jsqr so we polyfill without types
      const { default: jsQR } = await import('jsqr');
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });
      return code ? code.data : null;
    } catch (e) {
      console.error('CRTR Scanner: jsQR lazy load failed', e);
      return null;
    }
  }

  private scanLoop = async () => {
    if (!this.isActive || !this.videoEl) return;
    
    const now = Date.now();
    // Heavy throttle to ~10 FPS for battery conservation in the field
    if (now - this.lastFrameTime < 100) {
      this.scanLoopId = requestAnimationFrame(this.scanLoop);
      return;
    }
    this.lastFrameTime = now;

    if (this.videoEl.readyState >= this.videoEl.HAVE_CURRENT_DATA) {
      let detectedPayload: string | null = null;
      
      if (this.barcodeDetector) {
        try {
          const barcodes = await this.barcodeDetector.detect(this.videoEl);
          if (barcodes.length > 0) {
            detectedPayload = barcodes[0].rawValue;
          }
        } catch (e) {
          // Native detection silently fails, we fallback in the next frame if needed
        }
      } else {
        detectedPayload = await this.attemptPolyfillScan(this.videoEl);
      }

      if (detectedPayload) {
        this.dispatchEvent(new CustomEvent('crtr-qr-detected', {
          detail: detectedPayload,
          bubbles: true,
          composed: true
        }));
      }
    }

    if (this.isActive) {
      this.scanLoopId = requestAnimationFrame(this.scanLoop);
    }
  }

  render() {
    return html`
      <div class="viewfinder-container">
        ${this.isActive 
          ? html`
              <video playsinline muted></video>
              <canvas></canvas>
              <div class="overlay"></div>
              <div class="reticle"></div>
            `
          : html`
              <md-icon style="font-size: 64px; color: var(--md-sys-color-on-surface-variant)">
                qr_code_scanner
              </md-icon>
            `
        }
      </div>
      <div class="controls">
        ${this.errorMessage ? html`<div class="error">${this.errorMessage}</div>` : ''}
        
        <md-fab variant="primary" @click=${this.toggleCamera} aria-label="Toggle Scanner">
          <md-icon slot="icon">${this.isActive ? 'videocam_off' : 'videocam'}</md-icon>
        </md-fab>
        
        <div class="hint">
          ${this.isActive ? 'Align QR code inside reticle' : 'Tap massive button to enable scanner'}
        </div>
      </div>
    `;
  }
}
