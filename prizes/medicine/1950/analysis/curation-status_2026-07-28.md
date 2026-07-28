# Curation status — 2026-07-28

## P0 blocker

The saved official Philip S. Hench Facts snapshot gives his birthplace country
as `Jamaica`. The deterministic target `curate-report medicine/1950` cannot
extract that snapshot because `config/country-codes.json` has no `Jamaica`
alias. The report specifically requests the shared configuration addition.

This worker is restricted to `prizes/medicine/1950/**`, so it did not modify
the shared country-code configuration and deliberately did not create an
incomplete `prize.json`. A coordinator must add the ISO alpha-2 alias (`JM`)
and rerun the target report before canonical P0 can be written from its
proposal.

## Official P1 availability inspected

The saved Summary navigation offers a presentation speech and award-ceremony
video, but no press release, popular information, or scientific-background
entry. The presentation speech has been saved. Each laureate's saved lecture
page links only to a local saved Nobel Lecture PDF manuscript/document:
Kendall, Reichstein, and Hench. None links to slides, PPT, or a lecture video.

The Summary contains only three laureate portrait image candidates (Edward
Calvin Kendall, Tadeus Reichstein, and Philip Showalter Hench). The three
official candidate images were visually inspected and are each a single-person
head-and-shoulders portrait; none represents the shared prize as a whole. They
are retained here as rejected review candidates, not as a canonical overview
figure.
