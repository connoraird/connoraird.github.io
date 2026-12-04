# Tests

The Wainwright walk-data tests use Node.js's built-in test runner. From the
repository root, run:

```sh
node --test walks/data.test.cjs
```

No additional packages are required. The tests cover multi-peak walks,
peak-specific photos, legacy data formats, and invalid peak entries.
