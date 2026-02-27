// script.js

// --- Fitness Goals Logic ---
const plans = {
    'weight-loss': {
        title: 'Fat Shredder Plan',
        desc: 'High-intensity interval training (HIIT) mixed with steady-state cardio and a caloric deficit diet plan.'
    },
    'muscle-gain': {
        title: 'Hypertrophy Protocol',
        desc: 'Heavy compound lifting 4-5 days a week focusing on progressive overload and a high-protein surplus diet.'
    },
    'body-shape': {
        title: 'Sculpt & Tone',
        desc: 'Targeted isolation exercises combined with moderate cardio to refine specific muscle groups.'
    },
    'mental-fitness': {
        title: 'Mind & Body Connection',
        desc: 'Yoga, mobility work, and endurance training to build mental resilience and physical flexibility.'
    },
    'endurance': {
        title: 'Iron Lungs Program',
        desc: 'Long-distance running, cycling, and circuit training designed to maximize VO2 max and stamina.'
    }
};

function showGoalPlan() {
    const dropdown = document.getElementById('goal-dropdown');
    const resultDiv = document.getElementById('goal-result');
    const title = document.getElementById('plan-title');
    const desc = document.getElementById('plan-desc');
    
    if (!dropdown) return; // Not on the goals page

    const selected = dropdown.value;
    if (selected === 'none') {
        resultDiv.classList.add('hidden');
    } else {
        title.innerText = plans[selected].title;
        desc.innerText = plans[selected].desc;
        resultDiv.classList.remove('hidden');
    }
}

// --- Google Maps Logic ---
let map;
let service;
let infowindow;

function initMap() {
    const mapElement = document.getElementById('map');
    if (!mapElement) return; // Not on the maps page

    const defaultLocation = { lat: 40.7128, lng: -74.0060 }; // Default to NYC
    map = new google.maps.Map(mapElement, {
        center: defaultLocation,
        zoom: 13,
        styles: [
            { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
            { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
            { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] }
        ]
    });
    infowindow = new google.maps.InfoWindow();
}

function findNearMe() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            const pos = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            map.setCenter(pos);
            searchGyms(pos);
        }, () => {
            alert("Geolocation failed or permission denied.");
        });
    } else {
        alert("Your browser doesn't support geolocation.");
    }
}

function searchCity() {
    const query = document.getElementById('city-search').value;
    if (!query) return;

    const request = {
        query: query,
        fields: ['name', 'geometry'],
    };

    service = new google.maps.places.PlacesService(map);
    service.findPlaceFromQuery(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            map.setCenter(results[0].geometry.location);
            searchGyms(results[0].geometry.location);
        } else {
            alert("City not found.");
        }
    });
}

function searchGyms(location) {
    const request = {
        location: location,
        radius: '5000',
        type: ['gym']
    };

    service = new google.maps.places.PlacesService(map);
    service.nearbySearch(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            for (let i = 0; i < results.length; i++) {
                createMarker(results[i]);
            }
        }
    });
}

function createMarker(place) {
    if (!place.geometry || !place.geometry.location) return;

    const marker = new google.maps.Marker({
        map,
        position: place.geometry.location,
        title: place.name
    });

    google.maps.event.addListener(marker, "click", () => {
        infowindow.setContent(`<strong>${place.name}</strong><br>Rating: ${place.rating || 'N/A'}`);
        infowindow.open(map, marker);
    });
}