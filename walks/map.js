const WALK_PROGRESS_ANIMATION_DURATION_MS = 5000;

function createWainwrightControls(container, totalPeaks) {
  const progressPanel = document.createElement("div");
  progressPanel.className = "wainwright-progress";
  progressPanel.setAttribute("aria-label", "Wainwright walking progress");

  const progressHeading = document.createElement("div");
  progressHeading.className = "wainwright-progress-heading";
  const progressTitle = document.createElement("strong");
  progressTitle.textContent = "Wainwright adventure";
  const progressCount = document.createElement("span");
  progressCount.id = "walk-progress-count";
  progressHeading.append(progressTitle, progressCount);

  const progressTrack = document.createElement("div");
  progressTrack.className = "walk-progress-track";
  progressTrack.style.setProperty("--walk-progress", "0%");
  progressTrack.style.setProperty(
    "--walk-progress-duration",
    `${WALK_PROGRESS_ANIMATION_DURATION_MS}ms`,
  );

  const progressBar = document.createElement("div");
  progressBar.id = "walk-progress";
  progressBar.setAttribute("role", "progressbar");
  progressBar.setAttribute("aria-valuemin", "0");
  progressBar.setAttribute("aria-valuemax", `${totalPeaks}`);
  progressBar.setAttribute("aria-valuenow", "0");
  progressBar.setAttribute("aria-label", "Wainwright peaks walked");

  const progressFill = document.createElement("div");
  progressFill.className = "walk-progress-fill";
  progressBar.append(progressFill);

  const progressBoots = document.createElement("span");
  progressBoots.className = "walk-progress-boots";
  progressBoots.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 2; index += 1) {
    const boot = document.createElement("span");
    boot.className = "walk-progress-boot";
    boot.textContent = "🥾";
    progressBoots.append(boot);
  }
  progressTrack.append(progressBar, progressBoots);

  const progressMessage = document.createElement("p");
  progressMessage.id = "walk-progress-message";

  const pinLegend = document.createElement("p");
  pinLegend.className = "peak-pin-legend";
  const legendSwatch = document.createElement("span");
  legendSwatch.setAttribute("aria-hidden", "true");
  pinLegend.append(
    legendSwatch,
    document.createTextNode(
      "Green pins are walked; grey pins are still waiting for you.",
    ),
  );
  progressPanel.append(
    progressHeading,
    progressTrack,
    progressMessage,
    pinLegend,
  );

  const searchForm = document.createElement("form");
  searchForm.id = "peak-search-form";
  const searchLabel = document.createElement("label");
  searchLabel.htmlFor = "peak-search";
  searchLabel.textContent = "Search the Wainwrights";

  const searchControls = document.createElement("div");
  searchControls.className = "peak-search-controls";
  const searchInput = document.createElement("input");
  searchInput.id = "peak-search";
  searchInput.type = "search";
  searchInput.setAttribute("list", "peak-options");
  searchInput.placeholder = "Start typing a fell name";
  searchInput.autocomplete = "off";

  const peakOptions = document.createElement("datalist");
  peakOptions.id = "peak-options";

  const showButton = document.createElement("button");
  showButton.className = "btn";
  showButton.type = "submit";
  showButton.textContent = "Show on map";

  const resetButton = document.createElement("button");
  resetButton.className = "btn";
  resetButton.id = "reset-map";
  resetButton.type = "button";
  resetButton.textContent = "Reset map";
  searchControls.append(searchInput, peakOptions, showButton, resetButton);

  const searchStatus = document.createElement("p");
  searchStatus.id = "peak-search-status";
  searchStatus.setAttribute("role", "status");
  searchStatus.setAttribute("aria-live", "polite");
  searchStatus.textContent =
    "Choose a peak to zoom to it and open its walk details.";
  searchForm.append(searchLabel, searchControls, searchStatus);

  container.replaceChildren(progressPanel, searchForm);
  return {
    progressBar,
    progressFill,
    progressTrack,
    progressBoots,
    progressCount,
    progressMessage,
    searchForm,
    searchInput,
    peakOptions,
    searchStatus,
    resetButton,
  };
}

function appendWalkPhotos(container, photos) {
  for (const photo of photos) {
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = photo.alt;
    image.loading = "lazy";
    figure.append(image);
    if (photo.caption) {
      const caption = document.createElement("figcaption");
      caption.textContent = photo.caption;
      figure.append(caption);
    }
    container.append(figure);
  }
}

function createWalkPopup(walk, walkLabel) {
  const popup = document.createElement("article");
  popup.className = "wainwright-popup wainwright-walk-popup";

  const heading = document.createElement("h2");
  heading.textContent = walk.name || walkLabel;
  popup.append(heading);

  if (walk.date) {
    const date = document.createElement("p");
    date.textContent = `Completed ${walk.date}`;
    popup.append(date);
  }
  if (walk.notes) {
    const notes = document.createElement("p");
    notes.textContent = walk.notes;
    popup.append(notes);
  }

  for (const peak of walk.peaks) {
    const peakDetails = document.createElement("div");
    peakDetails.className = "wainwright-walk-entry";
    const peakHeading = document.createElement("h3");
    peakHeading.textContent = peak.name;
    peakDetails.append(peakHeading);
    if (peak.notes) {
      const notes = document.createElement("p");
      notes.textContent = peak.notes;
      peakDetails.append(notes);
    }
    appendWalkPhotos(peakDetails, [
      ...(walk.photos ?? []),
      ...(peak.photos ?? []),
    ]);
    popup.append(peakDetails);
  }

  return popup;
}

function renderWalksTable(container, walks, onSelectWalk) {
  const section = document.createElement("section");
  section.className = "wainwright-walk-log";

  const heading = document.createElement("h2");
  heading.textContent = "Walk log";
  section.append(heading);

  if (walks.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.textContent = "No walks recorded yet.";
    section.append(emptyState);
    container.replaceChildren(section);
    return;
  }

  const description = document.createElement("p");
  description.textContent =
    "Select a row to zoom to the walk and view its notes and photos.";
  section.append(description);

  const wrapper = document.createElement("div");
  wrapper.className = "table-responsive";
  const table = document.createElement("table");
  table.className = "table table-striped table-hover wainwright-walk-table";
  const caption = document.createElement("caption");
  caption.textContent = "Completed Wainwright walks";
  table.append(caption);

  const tableHead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  const dateHeader = document.createElement("th");
  dateHeader.scope = "col";
  const sortButton = document.createElement("button");
  sortButton.className = "btn btn-link wainwright-date-sort";
  sortButton.type = "button";
  dateHeader.append(sortButton);

  const walkHeader = document.createElement("th");
  walkHeader.scope = "col";
  walkHeader.textContent = "Walk";
  const peaksHeader = document.createElement("th");
  peaksHeader.scope = "col";
  peaksHeader.textContent = "Peaks";
  headerRow.append(dateHeader, walkHeader, peaksHeader);
  tableHead.append(headerRow);
  table.append(tableHead);

  const tableBody = document.createElement("tbody");
  table.append(tableBody);
  wrapper.append(table);
  section.append(wrapper);

  let dateAscending = false;
  const renderRows = () => {
    const sortedWalks = walks
      .map((walk, index) => ({ walk, index }))
      .sort((left, right) => {
        const leftDate = Date.parse(left.walk.date ?? "");
        const rightDate = Date.parse(right.walk.date ?? "");
        const leftHasDate = Number.isFinite(leftDate);
        const rightHasDate = Number.isFinite(rightDate);

        if (leftHasDate !== rightHasDate) return leftHasDate ? -1 : 1;
        if (!leftHasDate) return left.index - right.index;

        const dateOrder = dateAscending
          ? leftDate - rightDate
          : rightDate - leftDate;
        return dateOrder || left.index - right.index;
      });

    tableBody.replaceChildren(
      ...sortedWalks.map(({ walk, index }) => {
        const row = document.createElement("tr");
        const walkLabel = walk.name || `Walk ${index + 1}`;
        row.className = "wainwright-walk-row";
        row.tabIndex = 0;
        row.setAttribute("aria-label", `Show ${walkLabel} on the map`);
        const dateCell = document.createElement("td");
        dateCell.textContent = walk.date || "Date not recorded";
        const walkCell = document.createElement("td");
        walkCell.textContent = walkLabel;
        const peaksCell = document.createElement("td");
        peaksCell.textContent = walk.peaks.map((peak) => peak.name).join(", ");
        row.append(dateCell, walkCell, peaksCell);
        row.addEventListener("click", () => onSelectWalk(walk, walkLabel));
        row.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelectWalk(walk, walkLabel);
          }
        });
        return row;
      }),
    );

    dateHeader.setAttribute(
      "aria-sort",
      dateAscending ? "ascending" : "descending",
    );
    sortButton.textContent = dateAscending ? "Date ↑" : "Date ↓";
    sortButton.setAttribute(
      "aria-label",
      `Sort walks by completion date; ${
        dateAscending ? "oldest first" : "newest first"
      }`,
    );
  };
  sortButton.addEventListener("click", () => {
    dateAscending = !dateAscending;
    renderRows();
  });
  renderRows();

  container.replaceChildren(section);
}

async function loadWainwrightMap() {
  const status = document.getElementById("map-status");
  const mapElement = document.getElementById("wainwright-map");

  if (!window.L) {
    throw new Error(
      "The map library did not load. Check your internet connection and try again.",
    );
  }

  const [peaksResponse, walksResponse] = await Promise.all([
    fetch("walks/peaks.json"),
    fetch("walks/walks.json"),
  ]);
  if (!peaksResponse.ok || !walksResponse.ok) {
    throw new Error("Could not load the peak or walk data.");
  }

  const [peaks, walkData] = await Promise.all([
    peaksResponse.json(),
    walksResponse.json(),
  ]);
  const { walks, walksByPeak } = normalizeWalkData(walkData, peaks);
  const {
    progressBar,
    progressFill,
    progressTrack,
    progressBoots,
    progressCount,
    progressMessage,
    searchForm,
    searchInput,
    peakOptions,
    searchStatus,
    resetButton,
  } = createWainwrightControls(
    document.getElementById("wainwright-controls"),
    peaks.length,
  );
  const walkedCount = peaks.filter(
    (peak) => walksByPeak.get(peak.name).length > 0,
  ).length;
  progressBar.setAttribute("aria-valuemax", `${peaks.length}`);
  progressBar.setAttribute("aria-valuenow", "0");
  const progressPercent =
    peaks.length === 0 ? 0 : (walkedCount / peaks.length) * 100;
  const finishProgress = () => {
    progressBar.setAttribute("aria-valuenow", `${walkedCount}`);
    progressBar.setAttribute(
      "aria-valuetext",
      `${walkedCount} of ${peaks.length} peaks walked`,
    );
    progressFill.style.width = `${progressPercent}%`;
    progressTrack.style.setProperty("--walk-progress", `${progressPercent}%`);
  };
  if (
    progressPercent === 0 ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    finishProgress();
  } else {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        progressBoots.classList.add("is-walking");
        finishProgress();
        window.setTimeout(() => {
          progressBoots.classList.remove("is-walking");
        }, WALK_PROGRESS_ANIMATION_DURATION_MS);
      }),
    );
  }
  progressCount.textContent = `${walkedCount} of ${peaks.length} peaks walked`;
  progressMessage.textContent =
    walkedCount === 0
      ? "Your first summit is waiting!"
      : walkedCount === peaks.length
        ? "Every Wainwright walked — you're a legend!"
        : `${peaks.length - walkedCount} peaks to go. Keep climbing!`;

  const map = L.map(mapElement);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    maxZoom: 19,
  }).addTo(map);

  const markers = L.featureGroup();
  const peakMarkers = new Map();
  for (const peak of peaks) {
    const peakWalks = walksByPeak.get(peak.name);
    const walked = peakWalks.length > 0;
    const markerLabel = walked ? `${peak.name} (walked)` : peak.name;
    const iconSize = walked ? [25, 41] : [17, 27];
    const iconAnchor = walked ? [12, 41] : [8, 27];
    const popupAnchor = walked ? [1, -34] : [1, -23];
    const option = document.createElement("option");
    option.value = peak.name;
    peakOptions.append(option);

    const markerImage = new L.Icon.Default().createIcon();
    markerImage.className = "wainwright-pin-image";
    markerImage.alt = markerLabel;
    markerImage.title = markerLabel;
    markerImage.removeAttribute("style");

    const marker = L.marker([peak.latitude, peak.longitude], {
      alt: markerLabel,
      title: markerLabel,
      icon: L.divIcon({
        className: walked ? "walked-peak-marker" : "unwalked-peak-marker",
        html: markerImage,
        iconSize,
        iconAnchor,
        popupAnchor,
      }),
    });
    const popup = document.createElement("article");
    popup.className = "wainwright-popup";

    const heading = document.createElement("h2");
    heading.textContent = peak.name;
    popup.append(heading);

    const elevation = document.createElement("p");
    elevation.textContent = `${peak.heightMetres} m`;
    popup.append(elevation);

    for (const [index, walkEntry] of peakWalks.entries()) {
      const { walk, peak: walkPeak } = walkEntry;
      const walkDetails = document.createElement("div");
      walkDetails.className = "wainwright-walk-entry";
      const walkHeading = document.createElement("h3");
      walkHeading.textContent =
        walk.name || (walk.date ? `Walk on ${walk.date}` : `Walk ${index + 1}`);
      walkDetails.append(walkHeading);

      if (walk.date) {
        const date = document.createElement("p");
        date.textContent = walk.date;
        walkDetails.append(date);
      }
      if (walk.notes) {
        const notes = document.createElement("p");
        notes.textContent = walk.notes;
        walkDetails.append(notes);
      }
      if (walkPeak.notes) {
        const notes = document.createElement("p");
        notes.textContent = walkPeak.notes;
        walkDetails.append(notes);
      }

      const photos = [...(walk.photos ?? []), ...(walkPeak.photos ?? [])];
      for (const photo of photos) {
        const figure = document.createElement("figure");
        const image = document.createElement("img");
        image.src = photo.src;
        image.alt = photo.alt;
        image.loading = "lazy";
        figure.append(image);
        if (photo.caption) {
          const caption = document.createElement("figcaption");
          caption.textContent = photo.caption;
          figure.append(caption);
        }
        walkDetails.append(figure);
      }
      if (!walk.date && !walk.notes && !walkPeak.notes && photos.length === 0) {
        const emptyState = document.createElement("p");
        emptyState.textContent =
          "No walk notes or photos yet. Add them in walks/walks.json.";
        walkDetails.append(emptyState);
      }
      popup.append(walkDetails);
    }

    if (peakWalks.length === 0) {
      const emptyState = document.createElement("p");
      emptyState.textContent =
        "No walk notes or photos yet. Add them in walks/walks.json.";
      popup.append(emptyState);
    }

    marker.bindPopup(popup);
    markers.addLayer(marker);
    peakMarkers.set(peak.name, marker);
  }

  markers.addTo(map);
  const allPeaksBounds = markers.getBounds().pad(0.08);
  map.fitBounds(allPeaksBounds);
  status.textContent = `${peaks.length} Wainwright peaks shown. Select a pin to view its walk details.`;

  function showWalk(walk, walkLabel) {
    const walkMarkers = L.featureGroup(
      walk.peaks.map((peak) => peakMarkers.get(peak.name)),
    );
    const walkBounds = walkMarkers.getBounds();
    const walkCenter = walkBounds.getCenter();
    mapElement.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "center",
    });

    if (walk.peaks.length === 1) {
      map.setView(walkCenter, Math.max(map.getZoom(), 13));
    } else {
      map.fitBounds(walkBounds.pad(0.25), {
        maxZoom: 13,
        padding: [32, 32],
      });
    }

    L.popup({ maxWidth: 380 })
      .setLatLng(walkCenter)
      .setContent(createWalkPopup(walk, walkLabel))
      .openOn(map);
  }

  renderWalksTable(
    document.getElementById("wainwright-walks"),
    walks,
    showWalk,
  );

  function showSelectedPeak() {
    const searchTerm = searchInput.value.trim().toLocaleLowerCase();
    const peak = peaks.find(
      (candidate) => candidate.name.toLocaleLowerCase() === searchTerm,
    );
    if (!peak) {
      searchStatus.textContent = "Choose a peak from the suggestions.";
      return;
    }

    const marker = peakMarkers.get(peak.name);
    map.setView(marker.getLatLng(), Math.max(map.getZoom(), 13));
    marker.openPopup();
    searchStatus.textContent = `Showing ${peak.name}.`;
  }

  searchInput.addEventListener("change", showSelectedPeak);
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    showSelectedPeak();
  });
  resetButton.addEventListener("click", () => {
    map.closePopup();
    map.fitBounds(allPeaksBounds);
    searchInput.value = "";
    searchStatus.textContent = `Map reset to show all ${peaks.length} Wainwright peaks.`;
  });
}

loadWainwrightMap().catch((error) => {
  console.error("Could not initialise the Wainwright map.", error);
  document.getElementById("map-status").textContent =
    `The map could not be loaded: ${error.message}`;
});
