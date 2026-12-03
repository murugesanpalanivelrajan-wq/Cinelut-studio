# CINELUT STUDIO V2

A browser-based photo editor that imports a photo and applies a real 3D `.cube` LUT locally.

## Features
- Photo import (JPG, PNG and browser-supported image formats)
- Import 3D `.cube` LUT files
- Trilinear 3D LUT interpolation
- LUT intensity control (0–100%)
- Hold-to-compare original
- PNG export
- Local browser processing; photos are not uploaded

## Publish on GitHub Pages
1. Extract this ZIP.
2. Upload the individual files to the root of your GitHub repository (not the ZIP).
3. Make sure `index.html` is directly in the repository root.
4. Commit to `main`.
5. Repository Settings → Pages → Deploy from a branch → `main` → `/(root)` → Save.
6. Wait for the Pages deployment to finish, then open your Pages URL.

## Important
This version is a photo LUT editor. It does not yet edit video, create Lightroom presets, or include a LUT marketplace. It supports 3D `.cube` LUT files, not `.look`, `.3dl`, or 1D LUT files. Very large images may be downscaled to a maximum dimension of 2600 pixels for browser performance.
