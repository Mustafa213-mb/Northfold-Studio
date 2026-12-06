# Northfold Studio: Obys-style landing page

Plain HTML, CSS and vanilla JavaScript; no build step. GSAP 3.12.5 and
ScrollTrigger are loaded from cdnjs, and Lenis 1.1.20 is loaded from jsDelivr.
Open `index.html` directly or serve the folder with `npx serve .`.

## What is included

- Lenis inertia scrolling synchronized with GSAP ScrollTrigger, with native
  scrolling kept as a fallback.
- Scroll-triggered clip reveals, hero and gallery parallax, magnetic links,
  cursor-following project previews, and a curtain transition for section links.
- Responsive project imagery and a parallax image strip. Touch layouts show
  project images inline.
- An accessible mobile navigation overlay with keyboard focus handling, Escape
  support, and body scroll locking.
- Reduced-motion support that skips Lenis and motion effects and keeps content
  visible.

## Customizing project images

Replace `assets/images/project-1.jpg` through `project-5.jpg` with your own
optimized JPEGs, keeping the filenames or updating each project's `data-img`
and inline image `src` in `index.html`. Update each image's `alt` text to
describe the replacement. The filenames correspond to the projects in order.

The full-width strip uses `gallery-1.jpg` through `gallery-3.jpg`; replace those
files or update the matching image paths and descriptions in the gallery markup.
Image dimensions are declared in HTML to reserve layout space.

Project names and metadata are in the `.project` list in `index.html`. Motion
and interaction modules (scroll, navigation, cursor, images, and reveals) are
organized in `script.js`; layout and breakpoints are in `style.css`.
