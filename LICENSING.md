# Licensing

This repository mixes three kinds of material. Each has its own terms.

## 1. Code: MIT

Scripts, schemas, configuration, repo-local skills and the Web app
(`scripts/`, `schemas/`, `config/`, `.agents/`, `web/` except
`web/public/prize-assets/`) are released under the MIT License. See
[`LICENSE`](LICENSE).

## 2. Curated data and writing: CC BY 4.0

The editorial work in this repository is released under the
Creative Commons Attribution 4.0 International License (SPDX: `CC-BY-4.0`):
<https://creativecommons.org/licenses/by/4.0/legalcode>

This covers:

- the structure and editorial fields of every `prizes/<category>/<year>/prize.json`:
  `display` (label, one-liner, tags, alternative text, caption), laureate
  `role`, and `contributions` (question, advance, significance, validation);
- everything under `analysis/`, `docs/` and `wiki/`, and the notes under
  `prizes/<category>/<year>/analysis/`.

Attribution: "nobel research corpus, Shiqiang Wang,
https://github.com/WsinGithub/nobel".

## 3. Third-party material: not licensed by this repository

The following is copied or quoted from <https://www.nobelprize.org> and other
original publishers. It remains the property of its respective rights holders
(including the Nobel Foundation, the Royal Swedish Academy of Sciences, the
Nobel Assembly at Karolinska Institutet, illustrators and the laureates) and
is **not** covered by the licences above:

- every file under `prizes/<category>/<year>/sources/` (page snapshots, PDFs,
  lecture slides, images);
- the images under `web/public/prize-assets/`;
- text quoted verbatim from official pages inside `prize.json`: the Summary
  statement, prize motivations and laureate `work.official_text`.

These files are kept as dated evidence snapshots for research and
verification. Each source records its original URL in `prize.json`; consult
the original publisher's terms before reusing any of it. Rights holders who
want material removed can open an issue on this repository.

This repository is not affiliated with or endorsed by the Nobel Foundation.
