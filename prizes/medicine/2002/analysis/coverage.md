# Source coverage notes

Retrieved from NobelPrize.org on 2026-07-27.

- `popular-information/` returns the official NobelPrize.org "Page Not Found" page.
- `advanced-information/` returns the official NobelPrize.org "Page Not Found" page; no separately labelled scientific-background page was linked from the 2002 prize navigation.
- The three Nobel Lecture pages expose only a "Read the Nobel Lecture" PDF.  Those are lecture documents, not slide decks.  No official lecture slides/PPT/PPTX were offered on the inspected pages.
- The currently available official pages did not yield an overview-image candidate with both a prize-wide scientific explanation and complete figure caption/credit.  `display.figure` is therefore absent.
- Sydney Brenner's Facts page gives his place of death as Singapore.  `config/country-codes.json` has no Singapore mapping.  This worker is not authorized to change shared country mappings, so the canonical record retains the official death date but omits a country code pending coordinator resolution.
