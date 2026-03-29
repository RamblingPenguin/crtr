import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('crtr-map')
export class CrtrMap extends LitElement {
  @property({ type: Number }) userLat = 0;
  @property({ type: Number }) userLng = 0;
  @property({ type: Number }) radiusMiles = 5;
  @property({ type: Array }) missions: any[] = [];

  static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 200px;
      background: var(--md-sys-color-surface-container);
      border-radius: 16px;
      position: relative;
      overflow: hidden;
      margin-bottom: 24px;
    }
    .grid {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background-size: 20px 20px;
      background-image: radial-gradient(circle, var(--md-sys-color-outline) 1px, transparent 1px);
      opacity: 0.2;
    }
    .center-point {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 16px;
      height: 16px;
      background: var(--md-sys-color-primary);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      box-shadow: 0 0 0 4px var(--md-sys-color-primary-container);
      z-index: 2;
    }
    .center-label {
      position: absolute;
      top: calc(50% + 12px);
      left: 50%;
      transform: translateX(-50%);
      font-size: 0.75rem;
      font-weight: bold;
      color: var(--md-sys-color-on-surface);
    }
    .radius-ring {
      position: absolute;
      top: 50%;
      left: 50%;
      /* Scaled purely for visual constraint */
      width: 150px;
      height: 150px;
      border: 2px dashed var(--md-sys-color-primary);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      opacity: 0.3;
    }
    .mission-point {
      position: absolute;
      width: 12px;
      height: 12px;
      background: var(--md-sys-color-secondary);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      cursor: pointer;
    }
  `;

  render() {
    return html`
      <div class="grid"></div>
      <div class="radius-ring" style="width: ${Math.min(200, this.radiusMiles * 20)}px; height: ${Math.min(200, this.radiusMiles * 20)}px;"></div>
      <div class="center-point"></div>
      <div class="center-label">You</div>
      
      ${this.missions.filter(m => m.lat && m.lng).map(m => {
        // Calculate a dummy visual offset scaled against the max radius
        // This simulates a bounding box render without a mapping library
        const yOffset = ((m.lat - this.userLat) * 1000) || 0;
        const xOffset = ((m.lng - this.userLng) * 1000) || 0;
        
        // Clamp it visibly
        const top = Math.max(10, Math.min(90, 50 - yOffset));
        const left = Math.max(10, Math.min(90, 50 + xOffset));

        return html`
          <div class="mission-point" 
               style="top: ${top}%; left: ${left}%;" 
               title="${m.title}">
          </div>
        `;
      })}
    `;
  }
}
