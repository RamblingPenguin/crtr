# ADR-0005: Lit Web Components & Material Design 3

## Status

Accepted

## Context

Heavy frontend frameworks (React, Angular, Vue) introduce massive dependency trees,
frequent breaking changes, and complex build tooling. For a civic technology project
that must be maintained over a multi-decade legislative lifecycle, framework churn
is an existential risk. If React 24 ships a breaking change on the day the State of
Oregon needs to deploy a patch, the protocol is dead in the water.

Web Components are a browser-native standard (Custom Elements v2, Shadow DOM,
HTML Templates) with zero framework lock-in. They work in any browser that ships
with ES2022 support.

## Decision

Use **Lit** (a lightweight ~5KB library by Google) for Web Component authoring,
paired with **@material/web** (Material Design 3 Web Components) for the UI
design system.

### Why Lit (Not Raw Custom Elements)

Raw Custom Elements require significant boilerplate for reactive property management,
efficient DOM updates, and Shadow DOM styling. Lit provides a minimal abstraction
layer (~5KB gzipped) that eliminates this boilerplate while compiling to standard
Web Components.

### Why Material Design 3

- Ships as native Web Components (`<md-filled-button>`, `<md-list>`, etc.)
- Provides a CSS custom property-based theming system that maps directly to
  CRTR's "Crater & Canopy" design tokens
- Maintained by Google with long-term support commitments
- Meets WCAG 2.1 AA accessibility requirements out of the box

## AI Engineering Constraints

- **FORBIDDEN:** Do not generate React hooks, JSX, Angular modules, or Vue templates.
- **FORBIDDEN:** Do not use Tailwind, Bootstrap, or Bulma. Use M3 CSS custom
  properties for all styling.
- **REQUIRED:** Use Lit decorators (`@customElement`, `@property`, `@state`) for
  component definition.
- **REQUIRED:** Use Shadow DOM encapsulation for all shared `@crtr/ui` components.
- **REQUIRED:** Import Material Web components granularly (e.g.,
  `@material/web/button/filled-button.js`), never the full bundle.

## Consequences

### Positive
- ~5KB framework overhead vs. ~40KB+ for React/ReactDOM
- Zero framework lock-in — components work in any modern browser
- M3 provides a complete, accessible design system out of the box

### Negative
- Smaller ecosystem than React/Angular for pre-built complex components
- Developer familiarity with Lit is lower than mainstream frameworks
