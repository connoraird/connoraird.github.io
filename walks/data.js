function normalizeWalkData(walksData, peaks) {
  const peakNames = new Set(peaks.map(({ name }) => name));
  let walks;

  if (Array.isArray(walksData)) {
    walks = walksData.map((walk, walkIndex) => {
      if (
        !walk ||
        typeof walk !== "object" ||
        Array.isArray(walk) ||
        !Array.isArray(walk.peaks) ||
        walk.peaks.length === 0
      ) {
        throw new Error(
          `Walk ${walkIndex + 1} must have a non-empty peaks array.`,
        );
      }

      const walkPeakNames = new Set();
      const walkPeaks = walk.peaks.map((peak, peakIndex) => {
        const peakDetails = typeof peak === "string" ? { name: peak } : peak;
        if (
          !peakDetails ||
          typeof peakDetails !== "object" ||
          Array.isArray(peakDetails) ||
          typeof peakDetails.name !== "string"
        ) {
          throw new Error(
            `Peak ${peakIndex + 1} in walk ${walkIndex + 1} must have a name.`,
          );
        }
        if (!peakNames.has(peakDetails.name)) {
          throw new Error(
            `Walk ${walkIndex + 1} references an unknown peak: ${peakDetails.name}.`,
          );
        }
        if (walkPeakNames.has(peakDetails.name)) {
          throw new Error(
            `Walk ${walkIndex + 1} lists ${peakDetails.name} more than once.`,
          );
        }
        walkPeakNames.add(peakDetails.name);
        return peakDetails;
      });

      return { ...walk, peaks: walkPeaks };
    });
  } else if (walksData && typeof walksData === "object") {
    walks = Object.entries(walksData).map(([peakName, walk]) => {
      if (!walk || typeof walk !== "object" || Array.isArray(walk)) {
        throw new Error(`Walk data for "${peakName}" must be an object.`);
      }
      if (!peakNames.has(peakName)) {
        throw new Error(`Walk data references an unknown peak: ${peakName}.`);
      }

      const peakDetails = { name: peakName };
      if (walk.notes !== undefined) peakDetails.notes = walk.notes;
      if (walk.photos !== undefined) peakDetails.photos = walk.photos;
      return {
        date: walk.date,
        name: walk.name,
        peaks: [peakDetails],
      };
    });
  } else {
    throw new Error("Walk data must be an array or a peak-keyed object.");
  }

  const walksByPeak = new Map(peaks.map(({ name }) => [name, []]));
  for (const walk of walks) {
    for (const peak of walk.peaks) {
      walksByPeak.get(peak.name).push({ walk, peak });
    }
  }

  return { walks, walksByPeak };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { normalizeWalkData };
}
