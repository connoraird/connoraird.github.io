const assert = require("node:assert/strict");
const test = require("node:test");
const { normalizeWalkData } = require("./data.js");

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
