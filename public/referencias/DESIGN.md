---
name: Synthetic Intelligence Interface
colors:
  surface: '#111317'
  surface-dim: '#111317'
  surface-bright: '#37393e'
  surface-container-lowest: '#0c0e12'
  surface-container-low: '#1a1c20'
  surface-container: '#1e2024'
  surface-container-high: '#282a2e'
  surface-container-highest: '#333539'
  on-surface: '#e2e2e8'
  on-surface-variant: '#cbc3d7'
  inverse-surface: '#e2e2e8'
  inverse-on-surface: '#2f3035'
  outline: '#958ea0'
  outline-variant: '#494454'
  surface-tint: '#d0bcff'
  primary: '#d0bcff'
  on-primary: '#3c0091'
  primary-container: '#a078ff'
  on-primary-container: '#340080'
  inverse-primary: '#6d3bd7'
  secondary: '#5de6ff'
  on-secondary: '#00363e'
  secondary-container: '#00cbe6'
  on-secondary-container: '#00515d'
  tertiary: '#4edea3'
  on-tertiary: '#003824'
  tertiary-container: '#00a572'
  on-tertiary-container: '#00311f'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e9ddff'
  primary-fixed-dim: '#d0bcff'
  on-primary-fixed: '#23005c'
  on-primary-fixed-variant: '#5516be'
  secondary-fixed: '#a2eeff'
  secondary-fixed-dim: '#2fd9f4'
  on-secondary-fixed: '#001f25'
  on-secondary-fixed-variant: '#004e5a'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#111317'
  on-background: '#e2e2e8'
  surface-variant: '#333539'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md-mobile:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-base:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '450'
    lineHeight: 18px
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-max: 1200px
  gutter: 24px
  margin-desktop: 40px
  margin-mobile: 16px
  chat-max-width: 800px
---

## Brand & Style

The design system is engineered for high-fidelity AI interactions, blending the precision of developer tools with the fluidity of modern consumer interfaces. The aesthetic is rooted in **Modern Minimalism** with heavy influences from **Glassmorphism**, creating a layered environment that feels deep and immersive. 

The target audience consists of professionals and learners who require a focused, "lights-out" environment for deep work. The interface should evoke a sense of advanced capability, calm authority, and technical sophistication. Depth is achieved through luminosity and transparency rather than traditional skeuomorphism, prioritizing a "software-as-a-lens" feeling where the AI content is the primary focus.

## Colors

The palette is anchored in a "Deep Space" foundation to maximize contrast for the vibrant accent colors. 

- **Foundation:** The primary background uses `#0F1115` for the main canvas, while `#1A1D23` provides elevation for panels and containers.
- **Accents:** Violet (`#8B5CF6`) serves as the primary action color and user identity marker. Cyan (`#22D3EE`) is used for system states and AI-generated highlights. Emerald Green (`#10B981`) is strictly reserved for positive metrics, success states, and live data feeds.
- **Surface Treatment:** All elevated surfaces use a semi-transparent overlay logic to achieve a glass-like appearance, ensuring the accent colors "glow" against the dark backdrop.

## Typography

This design system utilizes a tri-font strategy to balance editorial impact, readability, and technical precision.

- **Geist (Headlines):** Used for prominent headers and display text. Its geometric precision conveys a modern, technical feel.
- **Inter (Body):** The workhorse for chat messages and general UI. It provides maximum legibility during long-form AI responses.
- **JetBrains Mono (Technical):** Dedicated to code snippets, metrics, timestamps, and metadata labels. This distinguishes "data" from "conversation."

All typography scales are designed with a tighter letter-spacing for large headlines to maintain a cohesive visual "block" feel.

## Layout & Spacing

The layout follows a **Fluid Grid** model with a maximum content constraint for readability.

- **Central Focus:** The chat stream is centered with a max-width of 800px to prevent excessive line lengths in AI responses.
- **Sidebar Architecture:** Supporting tools and history reside in a 280px collapsible sidebar on the left, using a translucent surface.
- **Rhythm:** A 4px baseline grid ensures consistent vertical rhythm. Use 12px (3 units) for tight groupings and 24px (6 units) for standard sectional spacing.
- **Responsive Behavior:** On mobile, sidebars transition to full-screen overlays, and horizontal margins shrink to 16px to maximize the text area.

## Elevation & Depth

Depth is established through **Tonal Layering** and **Backdrop Blurs** rather than heavy drop shadows.

- **Level 0 (Base):** `#0F1115` - The bottom-most layer.
- **Level 1 (Card/Bubble):** `#1A1D23` with a 1px `glass_stroke`.
- **Level 2 (Active/Floating):** Surface color with a 20px Backdrop Blur (15%) and a subtle glow shadow: `0 8px 32px rgba(0, 0, 0, 0.4)`.

Shadows should never be pure black; they should always be tinted with the background color to maintain the dark-mode richness. Light sources are perceived as coming from the top-center, creating a subtle 1px highlight on the top edge of all elevated components.

## Shapes

The design system employs a **Rounded** philosophy to soften the technical nature of the interface.

- **Standard Elements:** Buttons, input fields, and small cards use `rounded-md` (0.5rem).
- **Chat Bubbles & Main Cards:** Use `rounded-xl` (1.5rem) to create a distinct, friendly container for information.
- **Interactive States:** On hover, certain elements may transition from `rounded-md` to `rounded-lg` to provide tactile visual feedback.

## Components

### Chat Bubbles
- **User Bubble:** Solid background using the primary Violet (`#8B5CF6`). Text is white. Alignment is right-side.
- **AI Bubble:** Glassmorphic surface (`#1A1D23` at 80% opacity) with a subtle 1px border. Alignment is left-side. Uses the secondary Cyan for icons.

### Buttons
- **Primary:** Solid Violet with white text. High contrast, `rounded-md`.
- **Ghost:** Transparent background with the `glass_stroke`. Uses Cyan for text/icons to indicate interactivity.

### Input Field
- Fixed to the bottom of the viewport with a heavy backdrop blur. 
- Uses a "pill" shape (`rounded-xl`) and a subtle inner glow when focused.

### Metrics Display
- Small cards with a `jetbrainsMono` font. 
- Value is large and prominent (Cyan or Emerald), while the label is small, uppercase, and muted (Label-caps style).

### Code Blocks
- Deep black background (`#050505`).
- Syntax highlighting uses the Cyan/Violet/Emerald palette for a cohesive brand feel. 
- Top bar includes a "Copy" button and the language name in `Label-caps`.