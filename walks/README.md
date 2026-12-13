# Walking thw wainwrights developer notes

## Adding walk notes and photos

Add one object per walk to the `walks/walks.json` array. List every fell reached
on that walk in `peaks`, using the names exactly as they appear on the map. Put
photos in the walk's `photos` array and use the exact peak names in each photo's
`peaks` array to link it to those peaks. A tagged photo appears once in the walk
view and in the popup for each tagged peak. Peak-level `photos` entries remain
supported for older data. Walk-level notes describe the route. The date and walk
name appear in each peak's popup, and the walk log below the map is sortable by
completion date. Notes and photo captions support plain text. Existing
peak-keyed data and older string-only `peaks` entries are still supported.

```json
[
  {
    "date": "2026-06-14",
    "name": "Catbells and Maiden Moor",
    "notes": "Add your notes about the route, weather, and highlights here.",
    "photos": [
      {
        "src": "walks/photos/catbells-summit-2026-06-14.jpg",
        "alt": "View from the Catbells summit",
        "caption": "The view from Catbells.",
        "peaks": ["Catbells"]
      },
      {
        "src": "walks/photos/ridge-2026-06-14.jpg",
        "alt": "The ridge between Catbells and Maiden Moor",
        "caption": "The ridge walk.",
        "peaks": ["Catbells", "Maiden Moor"]
      }
    ],
    "peaks": [{ "name": "Catbells" }, { "name": "Maiden Moor" }]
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
peak-tagged photos, legacy data formats, and invalid peak entries.
