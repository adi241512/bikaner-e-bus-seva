
/*
  Bikaner E-Bus Seva
  Route Finder and Analytics
  Data source: ../route_data/routes.js
*/

(() => {
    // Check that routes.js has loaded before this file.
    if (typeof routes === "undefined" || !Array.isArray(routes)) {
      console.error("Route data not loaded. Check the routes.js script path.");
  
      const message = document.getElementById("searchMessage");
      if (message) {
        message.textContent =
          "Route data could not load. Please check the routes.js file path.";
      }
      return;
    }
  
    const routeData = routes;
  
    const fromInput = document.getElementById("fromStop");
    const toInput = document.getElementById("toStop");
    const searchButton = document.getElementById("searchButton");
    const swapButton = document.getElementById("swapStops");
    const searchMessage = document.getElementById("searchMessage");
    const searchResults = document.getElementById("searchResults");
    const routeGrid = document.getElementById("routeGrid");
    const stopsList = document.getElementById("availableStops");
  
    // Collect the stops and route numbers from our dataset.
    const uniqueStops = [
      ...new Set(routeData.flatMap(route => route.stops))
    ].sort((a, b) => a.localeCompare(b));
  
    const uniqueRouteNumbers = [
      ...new Set(routeData.map(route => route.id))
    ];
  
    // Safely display route data as HTML text.
    function safeText(value) {
      return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[character]);
    }
  
    // Populate the datalist used by typeable stop fields.
    if (stopsList) {
      stopsList.innerHTML = "";
  
      uniqueStops.forEach(stop => {
        const option = document.createElement("option");
        option.value = stop;
        stopsList.appendChild(option);
      });
    }
  
    // Update analytics from the available route dataset.
    function updateAnalytics() {
      const routeCount = document.getElementById("routeCount");
      const stopCount = document.getElementById("stopCount");
      const routeNumberCount =
        document.getElementById("routeNumberCount");
  
      if (routeCount) routeCount.textContent = routeData.length;
      if (stopCount) stopCount.textContent = uniqueStops.length;
  
      if (routeNumberCount) {
        routeNumberCount.textContent = uniqueRouteNumbers.length;
      }
    }
  
    // Render all recorded route directions.
    function renderRouteCards() {
      if (!routeGrid) return;
  
      routeGrid.innerHTML = routeData.map((route, index) => `
        <article class="route-card">
          <div class="route-card-top">
            <span class="route-number">
              ROUTE ${safeText(route.id)}
            </span>
            <span class="small-label">
              ${route.stops.length} stops
            </span>
          </div>
  
          <h3>${safeText(route.direction)}</h3>
  
          <p>
            ${safeText(route.stops[0])}
            → ${safeText(route.stops[route.stops.length - 1])}
          </p>
  
          <div class="stop-count">
            <span>Stops along route</span>
            <strong>${route.stops.length}</strong>
          </div>
  
          <button
            class="card-button"
            type="button"
            data-route-index="${index}"
            aria-expanded="false"
          >
            View route details →
          </button>
  
          <div id="route-details-${index}" hidden>
            <ol class="stop-list">
              ${route.stops.map(stop => `
                <li>${safeText(stop)}</li>
              `).join("")}
            </ol>
          </div>
        </article>
      `).join("");
    }
  
    // Match stop names without caring about capital letters
    // or accidental spaces at the beginning or end.
    function findStop(stopName) {
      const query = stopName.trim().toLocaleLowerCase();
  
      return uniqueStops.find(
        stop => stop.toLocaleLowerCase() === query
      );
    }
  
    // Find routes where the destination occurs after the start.
    function findRoutes(from, to) {
      return routeData.filter(route => {
        const startIndex = route.stops.indexOf(from);
        const endIndex = route.stops.indexOf(to);
  
        return startIndex !== -1 &&
               endIndex !== -1 &&
               startIndex < endIndex;
      });
    }
  
    // Display the stops between the selected origin and destination.
    function displayResults(matches, from, to) {
      if (!searchResults || !searchMessage) return;
  
      if (matches.length === 0) {
        searchMessage.textContent =
          "No matching route was found in the available data. Try another pair of stops.";
  
        searchResults.innerHTML = "";
        return;
      }
  
      searchMessage.textContent =
        `Found ${matches.length} matching route direction(s).`;
  
      searchResults.innerHTML = matches.map(route => {
        const startIndex = route.stops.indexOf(from);
        const endIndex = route.stops.indexOf(to);
        const journeyStops =
          route.stops.slice(startIndex, endIndex + 1);
  
        return `
          <article class="result-card">
            <div class="route-card-top">
              <span class="route-number">
                ROUTE ${safeText(route.id)}
              </span>
              <span class="small-label">
                ${journeyStops.length} stops in selected section
              </span>
            </div>
  
            <h3>${safeText(route.direction)}</h3>
  
            <p>
              ${safeText(from)} → ${safeText(to)}
            </p>
  
            <ol class="stop-list">
              ${journeyStops.map(stop => `
                <li>${safeText(stop)}</li>
              `).join("")}
            </ol>
  
            <div class="stop-count">
              <span>Bus timings</span>
              <strong>Not available in source app</strong>
            </div>
          </article>
        `;
      }).join("");
    }
  
    // Search button handler.
    if (searchButton) {
      searchButton.addEventListener("click", () => {
        const from = findStop(fromInput ? fromInput.value : "");
        const to = findStop(toInput ? toInput.value : "");
  
        if (!from || !to) {
          if (searchMessage) {
            searchMessage.textContent =
              "Please enter or select valid stops from the suggestions.";
          }
  
          if (searchResults) searchResults.innerHTML = "";
          return;
        }
  
        if (from === to) {
          if (searchMessage) {
            searchMessage.textContent =
              "Choose two different stops for your journey.";
          }
  
          if (searchResults) searchResults.innerHTML = "";
          return;
        }
  
        // Normalize the input to the matching stop names.
        fromInput.value = from;
        toInput.value = to;
  
        displayResults(findRoutes(from, to), from, to);
      });
    }
  
    // Swap origin and destination.
    if (swapButton) {
      swapButton.addEventListener("click", () => {
        if (!fromInput || !toInput) return;
  
        const oldFrom = fromInput.value;
        fromInput.value = toInput.value;
        toInput.value = oldFrom;
  
        if (searchMessage) searchMessage.textContent = "";
        if (searchResults) searchResults.innerHTML = "";
      });
    }
  
    // Expand or collapse route details.
    if (routeGrid) {
      routeGrid.addEventListener("click", event => {
        const button = event.target.closest("[data-route-index]");
        if (!button) return;
  
        const index = Number(button.dataset.routeIndex);
        const details =
          document.getElementById(`route-details-${index}`);
  
        if (!details) return;
  
        details.hidden = !details.hidden;
  
        button.textContent = details.hidden
          ? "View route details →"
          : "Hide route details ↑";
  
        button.setAttribute(
          "aria-expanded",
          String(!details.hidden)
        );
      });
    }
  
    updateAnalytics();
    renderRouteCards();
  })();
  // Initialize the interactive Bikaner map
document.addEventListener("DOMContentLoaded", function () {
    const mapElement = document.getElementById("networkMap");

    if (!mapElement) return;

    if (typeof L === "undefined") {
        mapElement.innerHTML =
            "Map library could not load. Please check your internet connection.";
        return;
    }

    const map = L.map("networkMap").setView([28.0229, 73.3119], 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);

    L.marker([28.0229, 73.3119])
        .addTo(map)
        .bindPopup("<b>Bikaner, Rajasthan</b><br>Bus route exploration");

// Route map layers — different colour for each route
const routeColors = [
    "#e63946",
    "#2563eb",
    "#16a34a",
    "#9333ea",
    "#ea580c",
    "#0891b2"
];

const routeLayerGroup = L.layerGroup().addTo(map);

window.clearRouteLayers = function () {
    routeLayerGroup.clearLayers();
};



window.drawSelectedRoute = async function (route) {
    window.clearRouteLayers();

    if (!route || !Array.isArray(route.stops)) {
        console.warn("Selected route is not valid.");
        return;
    }

    const availableStops = route.stops
        .filter(stop => Array.isArray(stopCoordinates[stop]))
        .map(stop => ({
            name: stop,
            coordinates: stopCoordinates[stop]
        }));

    if (availableStops.length < 2) {
        console.warn("Not enough coordinates to draw this route.");
        return;
    }

    const routeIndex = routes.indexOf(route);
    const color = routeColors[
        Math.max(0, routeIndex) % routeColors.length
    ];

    
const roadCoordinates = [];
let totalDistanceMeters = 0;
let totalDurationSeconds = 0;

try {


    
        for (let i = 0; i < availableStops.length - 1; i++) {
            const start = availableStops[i].coordinates;
            const end = availableStops[i + 1].coordinates;

            const url =
                "https://router.project-osrm.org/route/v1/driving/" +
                `${start[1]},${start[0]};${end[1]},${end[0]}` +
                "?overview=full&geometries=geojson";

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Road routing service unavailable.");
            }

            const data = await response.json();
            totalDistanceMeters += data.routes[0].distance;
totalDurationSeconds += data.routes[0].duration;

            if (data.code !== "Ok" || !data.routes.length) {
                throw new Error("No road path found between two stops.");
            }

            const segment = data.routes[0].geometry.coordinates
                .map(([longitude, latitude]) => [latitude, longitude]);

            roadCoordinates.push(
                ...segment.slice(roadCoordinates.length ? 1 : 0)
            );
        }

        L.polyline(roadCoordinates, {
            color,
            weight: 5,
            opacity: 0.85
        }).addTo(routeLayerGroup);

        availableStops.forEach((stop, index) => {
            L.circleMarker(stop.coordinates, {
                radius: 6,
                color,
                fillColor: "#ffffff",
                fillOpacity: 1,
                weight: 3
            })
            .bindPopup(`<b>${index + 1}. ${stop.name}</b>`)
            .addTo(routeLayerGroup);
        });

        map.fitBounds(L.latLngBounds(roadCoordinates).pad(0.15));
        

       
        const stats = document.getElementById("routeTravelStats");

        if (stats) {
            const distanceKm = (totalDistanceMeters / 1000).toFixed(1);
            const totalMinutes = Math.round(totalDurationSeconds / 60);
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;

            const timeText = hours > 0
                ? `${hours} hr ${minutes} min`
                : `${minutes} min`;

            stats.textContent =
                `Approx. road distance: ${distanceKm} km | ` +
                `Estimated driving time: ${timeText}`;
        }

    } catch (error) {
        console.warn("Road route could not be loaded:", error);
        console.warn("Check the stop coordinates and try selecting the route again.");
    }
};




    setTimeout(function () {
        map.invalidateSize();
    }, 200);
});
// Map route selector: use the existing route data
(() => {
    const selector = document.getElementById("mapRouteSelect");
    const info = document.getElementById("mapRouteInfo");

    if (!selector || !info || !Array.isArray(routes)) return;

    // Add all available route directions to the selector
    routes.forEach((route, index) => {
        const option = document.createElement("option");
        option.value = index;

        const stops = Array.isArray(route.stops) ? route.stops : [];
        const start = stops[0] || "Unknown start";
        const end = stops[stops.length - 1] || "Unknown destination";

        option.textContent =
            `${route.routeNumber || route.route || "Route"}: ${start} → ${end}`;

        selector.appendChild(option);
    });

    selector.addEventListener("change", () => {
        if (selector.value === "") {
            info.textContent = "Select a route to see its stops.";
            return;
        }

        const route = routes[Number(selector.value)];
        if (!route || !Array.isArray(route.stops)) return;

        const heading = document.createElement("strong");
        heading.textContent = `${route.routeNumber || route.route || "Bus route"} — ${route.stops.length} stops`;

        const list = document.createElement("ol");
        list.className = "map-stop-list";

        route.stops.forEach(stop => {
            const item = document.createElement("li");
            item.textContent = stop;
            list.appendChild(item);
        });

        info.replaceChildren(heading, list);
      
        window.drawSelectedRoute(route);

    });
})();