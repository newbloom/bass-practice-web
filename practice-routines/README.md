# Practice Routines

The practice book lives in [`docs/README.md`](./docs/README.md).

Everything in `docs/` is generated from the JSON files in `data/`. To rebuild:

```bash
node practice-routines/scripts/build-docs.mjs
```

The build validates every tab before writing: pitch spelling, P Bass and Mustang fret range, pair pivot notes, and fill targets. See `build-report.json` for the last build summary.

- `data/` — source of truth for positions, pairs, progressions, fills and routines
- `scripts/` — music helpers and the Markdown generator
- `docs/` — generated practice pages, including the printable pack
