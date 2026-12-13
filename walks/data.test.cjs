const assert = require("node:assert/strict");
const test = require("node:test");
const {
  getPhotosForPeak,
  getPhotosForWalk,
  normalizeWalkData,
  paginateWalks,
  sortWalkEntriesNewestFirst,
} = require("./data.js");

const peaks = [
  { name: "Catbells" },
  { name: "Maiden Moor" },
  { name: "Great Gable" },
];

test("associates per-peak photos with the correct peak on a shared walk", () => {
  const catbellsPhoto = {
    src: "walks/photos/catbells.jpg",
    alt: "View from Catbells",
  };
  const walk = {
    date: "2026-06-14",
    name: "Catbells and Maiden Moor",
    notes: "A ridge walk.",
    peaks: [
      { name: "Catbells", photos: [catbellsPhoto] },
      { name: "Maiden Moor", photos: [] },
    ],
  };
  const { walks, walksByPeak } = normalizeWalkData([walk], peaks);

  assert.equal(walks.length, 1);
  assert.equal(walksByPeak.get("Catbells")[0].walk, walks[0]);
  assert.deepEqual(walksByPeak.get("Catbells")[0].peak.photos, [catbellsPhoto]);
  assert.equal(walksByPeak.get("Maiden Moor")[0].peak.name, "Maiden Moor");
  assert.deepEqual(walksByPeak.get("Great Gable"), []);
});

test("shares walk photos with tagged peaks without repeating them in the walk", () => {
  const sharedPhoto = {
    src: "walks/photos/ridge.jpg",
    alt: "The ridge",
    peaks: ["Catbells", "Maiden Moor"],
  };
  const catbellsPhoto = {
    src: "walks/photos/catbells.jpg",
    alt: "View from Catbells",
  };
  const walk = {
    peaks: [
      { name: "Catbells", photos: [catbellsPhoto] },
      { name: "Maiden Moor", photos: [{ ...sharedPhoto }] },
    ],
    photos: [sharedPhoto],
  };

  assert.deepEqual(getPhotosForPeak(walk, walk.peaks[0]), [
    sharedPhoto,
    catbellsPhoto,
  ]);
  assert.deepEqual(getPhotosForPeak(walk, walk.peaks[1]), [sharedPhoto]);
  assert.deepEqual(getPhotosForWalk(walk), [sharedPhoto, catbellsPhoto]);
});

test("rejects photo peak tags that are not unique peaks on the walk", () => {
  assert.throws(
    () =>
      normalizeWalkData(
        [
          {
            peaks: ["Catbells"],
            photos: [{ src: "walks/photos/photo.jpg", peaks: ["Great Gable"] }],
          },
        ],
        peaks,
      ),
    /peak not included in the walk: Great Gable/,
  );
  assert.throws(
    () =>
      normalizeWalkData(
        [
          {
            peaks: ["Catbells"],
            photos: [
              {
                src: "walks/photos/photo.jpg",
                peaks: ["Catbells", "Catbells"],
              },
            ],
          },
        ],
        peaks,
      ),
    /tags Catbells more than once/,
  );
});

test("keeps supporting earlier string-based walks and peak-keyed data", () => {
  const sharedPhoto = { src: "walks/photos/route.jpg", alt: "The route" };
  const stringWalk = {
    date: "2026-06-14",
    peaks: ["Catbells", "Maiden Moor"],
    photos: [sharedPhoto],
  };
  const normalizedStringWalk = normalizeWalkData([stringWalk], peaks);
  assert.deepEqual(normalizedStringWalk.walksByPeak.get("Catbells"), [
    { walk: normalizedStringWalk.walks[0], peak: { name: "Catbells" } },
  ]);
  assert.deepEqual(normalizedStringWalk.walks[0].photos, [sharedPhoto]);
  assert.deepEqual(
    getPhotosForPeak(normalizedStringWalk.walks[0], { name: "Catbells" }),
    [],
  );

  const legacyWalk = { date: "2026-06-14", notes: "Older entry." };
  const normalizedLegacyWalk = normalizeWalkData(
    { Catbells: legacyWalk },
    peaks,
  );
  assert.equal(
    normalizedLegacyWalk.walksByPeak.get("Catbells")[0].peak.notes,
    "Older entry.",
  );
});

test("rejects malformed, duplicate, and unknown peak entries", () => {
  assert.throws(
    () => normalizeWalkData([{ date: "2026-06-14" }], peaks),
    /non-empty peaks array/,
  );
  assert.throws(
    () => normalizeWalkData([{ peaks: [{ name: "Unknown Fell" }] }], peaks),
    /unknown peak: Unknown Fell/,
  );
  assert.throws(
    () =>
      normalizeWalkData([{ peaks: ["Catbells", { name: "Catbells" }] }], peaks),
    /lists Catbells more than once/,
  );
});

test("paginates six walks at a time and clamps to the last page", () => {
  const walks = Array.from({ length: 10 }, (_, index) => `Walk ${index + 1}`);

  assert.deepEqual(paginateWalks(walks), {
    items: walks.slice(0, 6),
    page: 1,
    pageCount: 2,
    startIndex: 0,
  });
  assert.deepEqual(paginateWalks(walks, 2), {
    items: walks.slice(6),
    page: 2,
    pageCount: 2,
    startIndex: 6,
  });
  assert.deepEqual(paginateWalks(walks, 20), {
    items: walks.slice(6),
    page: 2,
    pageCount: 2,
    startIndex: 6,
  });
  assert.throws(() => paginateWalks(walks, 0), /positive integer/);
});

test("sorts peak walk entries newest first and keeps undated entries last", () => {
  const entries = [
    { walk: { name: "Older walk", date: "2024-06-14" } },
    { walk: { name: "Undated walk" } },
    { walk: { name: "Newest walk", date: "2026-06-14" } },
    { walk: { name: "Same-date walk", date: "2026-06-14" } },
    { walk: { name: "Invalid date", date: "not-a-date" } },
  ];

  assert.deepEqual(
    sortWalkEntriesNewestFirst(entries).map(({ walk }) => walk.name),
    [
      "Newest walk",
      "Same-date walk",
      "Older walk",
      "Undated walk",
      "Invalid date",
    ],
  );
});
