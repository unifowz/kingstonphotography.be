# Kingston Photography

A portfolio for Shaun’s motorsport photography, with desktop, tablet and phone layouts. It runs on static hosting with local photographs, JavaScript and fonts. See [LEESMIJ.md](LEESMIJ.md) for the Dutch guide.

## Preview

Open `index.html` for the last published selection. To preview changes to photo folders, run `python update_albums.py --serve` or double-click `START.bat` with Python 3.9 or later installed. Refresh the browser to rescan. Stop the server with Ctrl+C.

Use the arrows or thumbnails to change the cover. The caption opens the selected album. In Portfolio, move across a cover to preview more frames or switch to Index to see the list. Each album has a shareable URL and Large and Compact layouts. The browser’s Back button restores your scroll position.

In the viewer, use the arrow keys to browse, Home and End to jump, or scroll the thumbnail strip. Click a photograph to zoom and move the pointer to pan. Press F to fill the window. Escape leaves zoom, then the expanded view, then the viewer. The site respects reduced motion.

On phones, open navigation with the menu button. Swipe horizontally on the homepage cover to change albums. In Gallery, swipe an album cover to preview more images or tap it to open the album. In the viewer, swipe to change photos, tap to zoom, drag to pan and tap again to zoom out.

## Publish an album

1. Place images directly in `albums/Album name/`. Use numbered filenames to control the order. The scanner accepts JPG, JPEG, PNG, GIF, WebP and AVIF. JPEG or PNG gives the layout the original dimensions. Renaming a folder changes its share link.
2. To create smaller previews, install Pillow once with `python -m pip install Pillow` and run `python make_previews.py`. This optional step skips up-to-date copies and keeps originals intact.
3. Run `python update_albums.py` or double-click `UPDATE-ALBUMS.bat`. This regenerates `albums.js`. A missing or older preview falls back to the original.
4. Publish `index.html`, `styles.css`, `script.js`, `albums.js` and the complete `albums/`, `previews/` and `assets/` directories together. Remove obsolete photos and matching previews from the host when retiring work.

Album URLs use fragments, so no server rewrites are required. Preserve the existing hosted collections at `/work`, `/24hrs-spa-2026`, `/wec-6hrs-of-spa-2026`, `/24hrs-barcelona-2026-accredited-creventic`, `/portrait`, `/street` and `/landscape`, along with the galleries linked from those pages. They live outside this repository. Update the links in `index.html` if those collections move.

## Curation and statistics

New folders appear automatically with their first image as the cover. The optional `editions` list at the top of `script.js` sets display order, names and selections. Match `folder` exactly and use filenames without extensions for `cover`, `sequence` and `feature`. The latter adds a landscape photo to the opening carousel. The five current frames have individual crops in `styles.css`. The three roof masks in `index.html` match the original framing of `DSC00636`, `DSC06165` and `DSC00842`. Keep these filenames tied to the same photographs. If the opening shot or domain changes, update the social preview and canonical URLs too.

The overview counts local files and folders. Every listed race album with a `circuit` counts as one weekend. Reuse the same spelling for return visits to a circuit. The initial collection contains 554 photographs in six albums, including five race weekends at four circuits. Gjerdrum contributes to photographs and albums only. These totals exclude external collections.

Contact details and publication credits are in `index.html`. Booking opens the visitor’s email app. DM Sans and Anton are served locally with their licenses under `assets/`.
