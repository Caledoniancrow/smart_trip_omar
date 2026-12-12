const TRIP_KEY = "smart-trip:trip";
const PREFIX = "smart-trip:";
const HYDRATE_DELAY_MS = 400;

export function loadTrip() {
  return new Promise((resolve) => {
    setTimeout(() => {
      try {
        const saved = localStorage.getItem(TRIP_KEY);
        resolve(saved ? JSON.parse(saved) : null);
      } catch {
        resolve(null);
      }
    }, HYDRATE_DELAY_MS);
  });
}

export function saveTrip(snapshot) {
  try {
    localStorage.setItem(TRIP_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function loadPreference(name, fallback) {
  try {
    return localStorage.getItem(PREFIX + name) ?? fallback;
  } catch {
    return fallback;
  }
}

export function savePreference(name, value) {
  try {
    localStorage.setItem(PREFIX + name, value);
  } catch {
    return;
  }
}
