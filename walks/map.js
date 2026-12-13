const WALK_PROGRESS_ANIMATION_DURATION_MS = 5000;
const DEFAULT_POPUP_MAX_WIDTH = 380;
const POPUP_MAP_EDGE_INSET = 16;
const POPUP_HORIZONTAL_CHROME = 32;
const POPUP_VERTICAL_CHROME = 48;
const LEAFLET_POPUP_WIDTH_ADJUSTMENT = 1;

function keepPopupWithinMap(map, popup) {
  const popupElement = popup.getElement();
  if (!popupElement) return;

  const mapBounds = map.getContainer().getBoundingClientRect();
  const popupBounds = popupElement.getBoundingClientRect();
  let offsetX = 0;
  let offsetY = 0;

  if (popupBounds.left < mapBounds.left + POPUP_MAP_EDGE_INSET) {
    offsetX = popupBounds.left - mapBounds.left - POPUP_MAP_EDGE_INSET;
  } else if (popupBounds.right > mapBounds.right - POPUP_MAP_EDGE_INSET) {
    offsetX = popupBounds.right - mapBounds.right + POPUP_MAP_EDGE_INSET;
  }
  if (popupBounds.top < mapBounds.top + POPUP_MAP_EDGE_INSET) {
    offsetY = popupBounds.top - mapBounds.top - POPUP_MAP_EDGE_INSET;
  } else if (popupBounds.bottom > mapBounds.bottom - POPUP_MAP_EDGE_INSET) {
    offsetY = popupBounds.bottom - mapBounds.bottom + POPUP_MAP_EDGE_INSET;
  }

  if (offsetX !== 0 || offsetY !== 0) {
    map.panBy([offsetX, offsetY], { animate: false });
  }
}

function addPopupSizeToggle(popupContent, leafletPopup, map) {
  let collapsedPopupWidth;
  const collapsedPopupMaxWidth = leafletPopup.options.maxWidth;
  const collapsedPopupMaxHeight = leafletPopup.options.maxHeight;
  const toggleButton = document.createElement("button");
  toggleButton.className =
    "btn btn-outline-secondary btn-sm wainwright-popup-size-toggle";
  toggleButton.type = "button";
  toggleButton.setAttribute("aria-label", "Enlarge popup");
  toggleButton.setAttribute("aria-pressed", "false");
  const toggleIcon = document.createElement("i");
  toggleIcon.className = "bi bi-arrows-angle-expand";
  toggleIcon.setAttribute("aria-hidden", "true");
  toggleButton.append(toggleIcon);
  popupContent.addEventListener(
    "load",
    (event) => {
      if (!(event.target instanceof HTMLImageElement)) return;
      leafletPopup.update();
      keepPopupWithinMap(map, leafletPopup);
    },
    true,
  );
  toggleButton.addEventListener("click", (event) => {
    event.stopPropagation();
    const expanded = toggleButton.getAttribute("aria-pressed") !== "true";
    toggleButton.setAttribute("aria-pressed", `${expanded}`);
    toggleIcon.className = expanded
      ? "bi bi-arrows-angle-contract"
      : "bi bi-arrows-angle-expand";
    toggleButton.setAttribute(
      "aria-label",
      expanded ? "Restore popup size" : "Enlarge popup",
    );
    const popupElement = popupContent.closest(".leaflet-popup");
    if (expanded && collapsedPopupWidth === undefined) {
      collapsedPopupWidth =
        popupContent.parentElement.getBoundingClientRect().width -
        LEAFLET_POPUP_WIDTH_ADJUSTMENT;
    }
    const mapSize = map.getSize();
    const expandedWidth = Math.max(
      100,
      mapSize.x - POPUP_MAP_EDGE_INSET * 2 - POPUP_HORIZONTAL_CHROME,
    );
    const expandedHeight = Math.max(
      100,
      mapSize.y - POPUP_MAP_EDGE_INSET * 2 - POPUP_VERTICAL_CHROME,
    );
    popupElement?.classList.toggle("is-expanded", expanded);
    if (expanded) {
      popupElement?.style.setProperty(
        "--expanded-popup-width",
        `${expandedWidth}px`,
      );
      popupElement?.style.setProperty(
        "--expanded-popup-height",
        `${expandedHeight}px`,
      );
    } else {
      popupElement?.style.removeProperty("--expanded-popup-width");
      popupElement?.style.removeProperty("--expanded-popup-height");
    }
    leafletPopup.options.maxWidth = expanded
      ? expandedWidth
      : (collapsedPopupWidth ?? collapsedPopupMaxWidth);
    leafletPopup.options.maxHeight = expanded
      ? expandedHeight
      : collapsedPopupMaxHeight;
    leafletPopup.update();
    keepPopupWithinMap(map, leafletPopup);
  });

  const heading = popupContent.querySelector("h2");
  const popupHeader = document.createElement("div");
  popupHeader.className = "wainwright-popup-header";
  heading.before(popupHeader);
  popupHeader.append(heading, toggleButton);
}

function createWainwrightControls(container, totalPeaks) {
  const progressPanel = document.createElement("div");
  progressPanel.className = "wainwright-progress";
  progressPanel.setAttribute("aria-label", "Wainwright walking progress");

  const progressHeading = document.createElement("div");
  progressHeading.className = "wainwright-progress-heading";
  const progressTitle = document.createElement("strong");
  progressTitle.textContent = "Wainwrights walked so far";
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
      "Green pins are walked; grey pins are still waiting.",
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
  if (photos.length === 0) return;

  const photoList = document.createElement("div");
  photoList.className = "wainwright-popup-photos";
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
    photoList.append(figure);
  }
  container.append(photoList);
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

  const peakList = document.createElement("p");
  peakList.className = "wainwright-walk-popup-peaks";
  peakList.textContent = walk.peaks.map((peak) => peak.name).join(", ");
  popup.append(peakList);

  for (const peak of walk.peaks) {
    if (!peak.notes) continue;
    const notes = document.createElement("p");
    notes.textContent = `${peak.name}: ${peak.notes}`;
    popup.append(notes);
  }

  appendWalkPhotos(popup, getPhotosForWalk(walk));

  return popup;
}

function renderWalkTimeline(container, walks, onSelectWalk, onSelectPeak) {
  const section = document.createElement("section");
  section.className = "wainwright-walk-log";

  const header = document.createElement("div");
  header.className = "wainwright-walk-log-header";
  const heading = document.createElement("h2");
  heading.textContent = "Walk timeline";
  header.append(heading);

  if (walks.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.textContent = "No walks recorded yet.";
    section.append(header, emptyState);
    container.replaceChildren(section);
    return;
  }

  const sortButton = document.createElement("button");
  sortButton.className = "btn btn-link wainwright-date-sort";
  sortButton.type = "button";
  header.append(sortButton);

  const description = document.createElement("p");
  description.textContent =
    "Select a peak to open its pin, or view a walk for its notes and photos.";
  const cards = document.createElement("div");
  cards.className = "wainwright-walk-cards";
  cards.id = "wainwright-walk-cards";

  const pagination = document.createElement("div");
  pagination.className = "wainwright-walk-pagination";
  const paginationSummary = document.createElement("span");
  paginationSummary.className = "wainwright-page-summary";
  const paginationNavigation = document.createElement("nav");
  paginationNavigation.setAttribute("aria-label", "Walk timeline pagination");
  const previousButton = document.createElement("button");
  previousButton.className = "btn btn-outline-secondary";
  previousButton.type = "button";
  previousButton.textContent = "Previous";
  previousButton.setAttribute("aria-controls", cards.id);
  const pageStatus = document.createElement("span");
  pageStatus.className = "wainwright-page-status";
  pageStatus.setAttribute("aria-live", "polite");
  const nextButton = document.createElement("button");
  nextButton.className = "btn btn-outline-secondary";
  nextButton.type = "button";
  nextButton.textContent = "Next";
  nextButton.setAttribute("aria-controls", cards.id);
  paginationNavigation.append(previousButton, pageStatus, nextButton);
  pagination.append(paginationSummary, paginationNavigation);

  let dateAscending = false;
  let currentPage = 1;
  const renderCards = () => {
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

    const page = paginateWalks(sortedWalks, currentPage);
    currentPage = page.page;
    cards.replaceChildren(
      ...page.items.map(({ walk, index }) => {
        const walkLabel = walk.name || `Walk ${index + 1}`;
        const card = document.createElement("article");
        card.className = "wainwright-walk-card";

        const date = document.createElement("span");
        date.className = "wainwright-walk-date";
        date.textContent = walk.date || "Date not recorded";

        const title = document.createElement("span");
        title.className = "wainwright-walk-title";
        title.textContent = walkLabel;

        const peakList = document.createElement("div");
        peakList.className = "wainwright-walk-peaks";
        for (const peak of walk.peaks) {
          const chip = document.createElement("button");
          chip.className = "wainwright-walk-peak";
          chip.type = "button";
          chip.setAttribute("aria-label", `Show ${peak.name} on the map`);
          chip.addEventListener("click", () => onSelectPeak(peak.name));
          chip.textContent = peak.name;
          peakList.append(chip);
        }

        card.append(date, title, peakList);

        const summary =
          walk.notes ||
          walk.peaks
            .map((peak) => peak.notes)
            .filter(Boolean)
            .join(" · ");
        if (summary) {
          const notes = document.createElement("span");
          notes.className = "wainwright-walk-summary";
          notes.textContent = summary;
          card.append(notes);
        }

        const thumbnails = getPhotosForWalk(walk)
          .slice(0, 4)
          .map((photo) => ({
            photo,
            peakName:
              photo.peaks?.join(", ") ||
              walk.peaks.find((peak) =>
                (peak.photos ?? []).some(
                  (peakPhoto) => peakPhoto.src === photo.src,
                ),
              )?.name ||
              walkLabel,
          }));
        if (thumbnails.length > 0) {
          const thumbnailList = document.createElement("span");
          thumbnailList.className = "wainwright-walk-thumbnails";
          for (const { photo, peakName } of thumbnails) {
            const thumbnail = document.createElement("span");
            thumbnail.className = "wainwright-walk-thumbnail";
            const image = document.createElement("img");
            image.alt = photo.alt || `Photo from ${peakName}`;
            image.loading = "lazy";
            image.addEventListener(
              "error",
              () => {
                thumbnail.remove();
                if (thumbnailList.childElementCount === 0) {
                  thumbnailList.remove();
                }
              },
              { once: true },
            );
            image.src = photo.src;
            const label = document.createElement("span");
            label.textContent = peakName;
            thumbnail.append(image, label);
            thumbnailList.append(thumbnail);
          }
          card.append(thumbnailList);
        }

        const action = document.createElement("button");
        action.className = "btn btn-link wainwright-walk-action";
        action.type = "button";
        action.textContent = "View on map";
        action.setAttribute("aria-label", `Show ${walkLabel} on the map`);
        action.addEventListener("click", () => onSelectWalk(walk, walkLabel));
        card.append(action);
        return card;
      }),
    );

    const endIndex = Math.min(page.startIndex + WALK_PAGE_SIZE, walks.length);
    paginationSummary.textContent = `Showing ${page.startIndex + 1}-${endIndex} of ${walks.length} walks`;
    pageStatus.textContent = `Page ${page.page} of ${page.pageCount}`;
    previousButton.disabled = page.page === 1;
    nextButton.disabled = page.page === page.pageCount;
    pagination.hidden = page.pageCount === 1;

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
    currentPage = 1;
    renderCards();
  });
  previousButton.addEventListener("click", () => {
    currentPage -= 1;
    renderCards();
  });
  nextButton.addEventListener("click", () => {
    currentPage += 1;
    renderCards();
  });
  renderCards();

  section.append(header, description, cards, pagination);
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
      ? "No wainwrights walked yet!"
      : walkedCount === peaks.length
        ? "Every Wainwright walked!"
        : `${peaks.length - walkedCount} peaks to go.`;

  const map = L.map(mapElement);
  const collapsedPopupMaxWidth = Math.max(
    100,
    Math.min(
      DEFAULT_POPUP_MAX_WIDTH,
      map.getSize().x - POPUP_MAP_EDGE_INSET * 2 - POPUP_HORIZONTAL_CHROME,
    ),
  );
  const collapsedPopupMaxHeight = Math.max(
    100,
    map.getSize().y - POPUP_MAP_EDGE_INSET * 2 - POPUP_VERTICAL_CHROME,
  );
  map.on("popupopen", ({ popup }) => keepPopupWithinMap(map, popup));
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

    const createPeakWalkDetails = (walkEntry, index) => {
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

      const photos = getPhotosForPeak(walk, walkPeak);
      appendWalkPhotos(walkDetails, photos);
      if (!walk.date && !walk.notes && !walkPeak.notes && photos.length === 0) {
        const emptyState = document.createElement("p");
        emptyState.textContent =
          "No walk notes or photos yet. Add them in walks/walks.json.";
        walkDetails.append(emptyState);
      }
      return walkDetails;
    };

    const orderedPeakWalks = sortWalkEntriesNewestFirst(peakWalks);
    if (orderedPeakWalks.length > 1) {
      const carousel = document.createElement("section");
      carousel.className = "wainwright-peak-walk-carousel";
      const controls = document.createElement("nav");
      controls.className = "wainwright-peak-walk-controls";
      controls.setAttribute("aria-label", `Walks for ${peak.name}`);

      const previousButton = document.createElement("button");
      previousButton.className = "btn btn-outline-secondary btn-sm";
      previousButton.type = "button";
      previousButton.textContent = "←";
      previousButton.setAttribute("aria-label", "Show newer walk");

      const counter = document.createElement("span");
      counter.className = "wainwright-peak-walk-counter";
      counter.setAttribute("aria-live", "polite");
      counter.setAttribute("aria-atomic", "true");

      const nextButton = document.createElement("button");
      nextButton.className = "btn btn-outline-secondary btn-sm";
      nextButton.type = "button";
      nextButton.textContent = "→";
      nextButton.setAttribute("aria-label", "Show older walk");

      const walkDetails = document.createElement("div");
      walkDetails.className = "wainwright-peak-walk-slide";
      let activeIndex = 0;
      const renderActiveWalk = () => {
        walkDetails.replaceChildren(
          createPeakWalkDetails(orderedPeakWalks[activeIndex], activeIndex),
        );
        counter.textContent = `Walk ${activeIndex + 1} of ${orderedPeakWalks.length}`;
        previousButton.disabled = activeIndex === 0;
        nextButton.disabled = activeIndex === orderedPeakWalks.length - 1;
      };

      previousButton.addEventListener("click", () => {
        activeIndex -= 1;
        renderActiveWalk();
      });
      nextButton.addEventListener("click", () => {
        activeIndex += 1;
        renderActiveWalk();
      });
      controls.append(previousButton, counter, nextButton);
      carousel.append(controls, walkDetails);
      popup.append(carousel);
      renderActiveWalk();
    } else if (orderedPeakWalks.length === 1) {
      popup.append(createPeakWalkDetails(orderedPeakWalks[0], 0));
    }

    if (orderedPeakWalks.length === 0) {
      const emptyState = document.createElement("p");
      emptyState.textContent =
        "No walk notes or photos yet. Add them in walks/walks.json.";
      popup.append(emptyState);
    }

    marker.bindPopup(popup, {
      maxWidth: collapsedPopupMaxWidth,
      maxHeight: collapsedPopupMaxHeight,
      autoPan: false,
    });
    addPopupSizeToggle(popup, marker.getPopup(), map);
    markers.addLayer(marker);
    peakMarkers.set(peak.name, marker);
  }

  markers.addTo(map);
  const allPeaksBounds = markers.getBounds().pad(0.08);
  map.fitBounds(allPeaksBounds);
  status.textContent = `${peaks.length} Wainwright peaks shown. Select a pin to view its details.`;

  function scrollMapIntoView() {
    mapElement.scrollIntoView({
      behavior: "auto",
      block: "center",
    });
  }

  function showWalk(walk, walkLabel) {
    const walkMarkers = L.featureGroup(
      walk.peaks.map((peak) => peakMarkers.get(peak.name)),
    );
    const walkBounds = walkMarkers.getBounds();
    const walkCenter = walkBounds.getCenter();
    scrollMapIntoView();

    if (walk.peaks.length === 1) {
      map.setView(walkCenter, Math.max(map.getZoom(), 13), {
        animate: false,
      });
    } else {
      map.fitBounds(walkBounds.pad(0.25), {
        maxZoom: 13,
        padding: [32, 32],
        animate: false,
      });
    }

    const walkPopup = L.popup({
      maxWidth: collapsedPopupMaxWidth,
      maxHeight: collapsedPopupMaxHeight,
      autoPan: false,
    })
      .setLatLng(walkCenter)
      .setContent(createWalkPopup(walk, walkLabel));
    addPopupSizeToggle(walkPopup.getContent(), walkPopup, map);
    walkPopup.openOn(map);
    keepPopupWithinMap(map, walkPopup);
  }

  function showPeakOnMap(peakName) {
    const marker = peakMarkers.get(peakName);
    if (!marker) {
      throw new Error(`Could not find a map pin for ${peakName}.`);
    }

    scrollMapIntoView();
    map.setView(marker.getLatLng(), Math.max(map.getZoom(), 13), {
      animate: false,
    });
    marker.openPopup();
    keepPopupWithinMap(map, marker.getPopup());
    searchInput.value = peakName;
    searchStatus.textContent = `Showing ${peakName}.`;
  }

  renderWalkTimeline(
    document.getElementById("wainwright-walks"),
    walks,
    showWalk,
    showPeakOnMap,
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

    showPeakOnMap(peak.name);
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
