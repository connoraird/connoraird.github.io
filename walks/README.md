# Walking thw wainwrights developer notes

## Adding walk notes and photos

Add one object per walk to the `walks/walks.json` array. List every fell reached
on that walk in `peaks`, using the names exactly as they appear on the map. Each
peak can have its own notes and photos; walk-level notes describe the route. The
date and walk name appear in each peak's popup, and the walk log below the map
is sortable by completion date. Put photos in `walks/photos/` and use their
paths in the `src` fields. Notes and photo captions support plain text. Existing
peak-keyed data and older string-only `peaks` entries are still supported.

```json
[
  {
    "date": "2026-06-14",
    "name": "Catbells and Maiden Moor",
    "notes": "Add your notes about the route, weather, and highlights here.",
    "peaks": [
      {
        "name": "Catbells",
        "photos": [
          {
            "src": "walks/photos/catbells-summit-2026-06-14.jpg",
            "alt": "View from the Catbells summit",
            "caption": "The view from Catbells."
          }
        ]
      },
      {
        "name": "Maiden Moor",
        "photos": [
          {
            "src": "walks/photos/maiden-moor-summit-2026-06-14.jpg",
            "alt": "View from the Maiden Moor summit",
            "caption": "The view from Maiden Moor."
          }
        ]
      }
    ]
  }
]
```

## Tests

The Wainwright walk-data tests use Node.js's built-in test runner. From the
repository root, run:

```sh
node --test walks/data.test.cjs
```

No additional packages are required. The tests cover multi-peak walks,
peak-specific photos, legacy data formats, and invalid peak entries.
