---
name: glass-ui
description: Glass (Liquid Glass style) visual effect for interface surfaces. Use when styling a panel, toolbar, sheet, card or control with translucent, blurred, refracting material, or when the owner says "glass", "Liquid Glass" or "rust-glass". Optional, never required.
license: MIT
---
# Glass UI

Adapted from the design ideas of rust-glass by MasterKPG (MIT or Apache-2.0),
https://github.com/MasterKPG/rust-glass. Only the portable visual rules are
kept; its Rust and GPU code is out of scope. `apple-design` and the design
tokens win on conflict.

Use glass when it fits. Skip it when it hurts legibility, density or
performance. It is a preference, not a requirement.

## Where glass belongs
- The navigation and control layer that floats above content: toolbars,
  sidebars, sheets, popovers, menus, tab bars.
- Not on content itself (tables, text bodies, forms people read for hours).
- Not on glass over glass over glass: one glass layer deep by default.

## Rules
1. Needs a backdrop. Glass shows what is behind it; on a flat background
   add a gradient or content, or use a solid surface.
2. Blur and tint the backdrop; keep text on glass at 4.5:1 contrast,
   computed against the worst backdrop, not the average.
3. Edge defines the shape: a thin rim light along the outline, a soft
   shadow tinted by the light passing through, never a hard border.
4. Refraction is optional detail: bend the backdrop slightly inward at the
   rounded edge, with a hint of color dispersion. Skip it on the web
   unless an SVG filter or shader is already in use.
5. Nearby glass shapes may merge like liquid drops; keep spacing consistent
   otherwise.
6. Motion uses springs, interruptible, frame-rate independent. Respect
   reduced motion and reduced transparency: fall back to a solid surface
   with the same tokens.
7. Colors and radii come from `design/tokens.json`; add no new values.

## Web recipe
`backdrop-filter: blur(...) saturate(...)` over a translucent token color,
a 1px inset highlight, a soft shadow, and an `@supports not
(backdrop-filter: blur(1px))` solid fallback.

## Done when
Text contrast is checked on the worst backdrop, a no-transparency fallback
exists, and glass sits only on the control layer.
