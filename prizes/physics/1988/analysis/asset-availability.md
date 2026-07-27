# 1988 Physics asset availability

Checked 2026-07-27 against the official NobelPrize.org prize and lecture pages.

- Each of the three Nobel lecture pages links to a PDF document. The linked files are lecture texts, not slide decks; they are therefore represented in `prize.json` as link-only `lecture-document` sources.
- No official slide, PPT, or PPTX asset was identified for Leon M. Lederman, Melvin Schwartz, or Jack Steinberger. No placeholder `lecture-slides` source is created.
- The available official search text did not expose a semantic image with both a complete caption and complete credit. The Summary’s visible lead image is a Lederman portrait credit, so it is not a whole-prize overview figure. No `display.figure` is set.
- Direct NobelPrize.org downloads were unavailable in this environment (403 in the web fetcher and no remote connection from the deterministic request); saved HTML uses the repository’s established `browser-text` snapshot representation.
