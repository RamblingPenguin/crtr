import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('page-the-crisis')
export class PageTheCrisis extends LitElement {
  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      padding: 64px 0;
    }

    h1 {
      font-family: var(--md-sys-typescale-display-large-font);
      font-size: clamp(2rem, 4vw, 3rem);
      color: var(--md-sys-color-primary);
      margin-bottom: 24px;
      line-height: 1.2;
      max-width: 800px;
    }

    .lead {
      font-family: var(--md-sys-typescale-body-large-font);
      font-size: 1.5rem;
      color: var(--md-sys-color-on-surface-variant);
      margin-bottom: 64px;
      max-width: 800px;
      line-height: 1.5;
    }

    .section-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 40px;
      margin-bottom: 64px;
    }

    .card {
      background: var(--md-sys-color-surface-variant);
      padding: 40px;
      border-radius: 24px;
    }

    .card h2 {
      font-family: var(--md-sys-typescale-headline-medium-font);
      color: var(--md-sys-color-on-surface);
      margin-top: 0;
      margin-bottom: 16px;
    }

    .card p {
      font-family: var(--md-sys-typescale-body-large-font);
      font-size: 1.125rem;
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.6;
    }

    .callout {
      border-left: 4px solid var(--md-sys-color-error);
      padding-left: 24px;
      margin: 40px 0;
    }

    .callout h2 {
      color: var(--md-sys-color-error);
      margin-top: 0;
    }

    .callout p {
      font-size: 1.25rem;
      color: var(--md-sys-color-on-surface);
      line-height: 1.6;
    }
  `;

  render() {
    return html`
      <h1>The $800M Deferred Maintenance Crisis</h1>
      <p class="lead">
        Oregon's state parks, municipal storm drains, and wildfire-prone brush lands are decaying faster than unionized public works crews can physically maintain them.
      </p>

      <div class="callout">
        <h2>The "Weekend Civic Tax"</h2>
        <p>
          State agencies currently rely almost exclusively on weekend volunteer events to close the maintenance gap. This is fundamentally inequitable. Working families, single parents, and essential workers cannot afford to donate their Saturdays to clear invasive ivy. Meanwhile, thousands of able-bodied corporate professionals are trapped behind screens from Tuesday through Thursday while critical civic infrastructure sits unmaintained.
        </p>
      </div>

      <div class="section-grid">
        <div class="card">
          <h2>The Triage Bottleneck</h2>
          <p>
            Highly-trained, unionized municipal workers are constantly sidelined by low-skill, high-volume tasks. Instead of repairing critical water mains or stabilizing dangerous retaining walls, heavy machinery operators spend hours clearing simple brush or picking up roadside litter. By failing to triage the low-skill backlog, we are actively wasting expert labor.
          </p>
        </div>
        <div class="card">
          <h2>The Escalating Costs</h2>
          <p>
            When routine maintenance is deferred, minor issues compound into catastrophic failures. A $200 brush-clearing deficit in July becomes a $5 million wildfire suppression cost in September. We are currently borrowing against the physical resilience of our state. The math requires immediate, massive mobilization.
          </p>
        </div>
      </div>
    `;
  }
}
