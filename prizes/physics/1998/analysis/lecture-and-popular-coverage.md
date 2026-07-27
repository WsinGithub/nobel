# Lecture and popular-information coverage

- The official 1998 Physics prize navigation lists a press release, advanced
  information, and award ceremony speech, but no Popular information page. The
  conventional `/popular-information/` URL returns HTTP 404 (checked 2026-07-27).
- Each laureate's official lecture page was inspected. It links only to a PDF
  labeled “Read the Nobel Lecture”; no slide deck, PPT, or PPTX is linked.
  The three PDFs are therefore preserved as `lecture-document` sources and no
  `lecture-slides` source is created.
- The saved 1998 lecture HTML puts a dated paragraph between the laureate-page
  navigation and its `<h2>` title. The shared validator supports this legacy
  layout, so each local HTML snapshot is retained in its laureate's sole
  `nobel-lecture` P1 source; the linked PDF remains a separate
  `lecture-document` source.

## Overview figure

- The official press-release candidates were visually reviewed. The third
  figure, the Hall-resistance graph with the 1/3 fractional plateau, is the
  only candidate that represents the prize's central result; its adjacent
  official caption identifies the Störmer–Tsui step and credits “Science
  1990”.
- The source asset is GIF (`phyfig398.gif`). The reviewed image workflow
  accepts only JPEG, PNG, or WebP snapshots and correctly refused to apply it.
  No format-converted derivative is created, and `display.figure` remains
  absent.
