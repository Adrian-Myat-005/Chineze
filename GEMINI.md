# Chineze Project Memories

## Engineering Standards & UI Preferences
- **Aesthetic:** strictly minimalist black-and-white theme.
- **Base Colors:** Light mode uses cream (`#f9f7f2`) background; Dark mode uses deep charcoal (`#121212`).
- **Tactile UI:** Realistic white buttons with solid 3D shadows (`box-shadow: 0 4px 0 #cccccc`). Animation uses vertical `translateY` offset rather than scaling.
- **Emoji Prohibition:** Never use emojis. Use monochrome system Unicode symbols (e.g., `←`, `→`, `▶`, `‖`, `«`, `»`, `🔈`) or uppercase text labels.
- **Stability:** Disable double-tap zoom and ripple effects. Use `touch-action: manipulation` and `user-select: none`.
- **Branding:** Branding header ("Chineze") appears only on the main landing page.

## Functional Requirements
- **Flashcards:** Support 3D flip animation (to and fro) with Pinyin and translation visible on the back face only.
- **Writing Mode:**
    - Consolidated 3-button animation controls: Backward (Undo), Play/Pause/Restart (Center), and Forward (Step).
    - Double-click center button clears character.
    - Support multi-character words using tactile tabs.
    - Strip parentheses and their content (e.g., `(text)`) from writing strings.
- **Navigation:** Persistent back buttons and language switches in fixed top corners. Instant navigation by force-unlocking animation busy states.
- **Offline First:** Bundle all libraries (e.g., `hanzi-writer.min.js`) locally.

## Project Context
- **Data:** HSK word lists parsed from local `dataN` files into `data.js`.
- **Hosting:** GitHub Pages deployment.
