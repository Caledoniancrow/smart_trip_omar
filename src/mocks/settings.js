const SETTINGS_KEY = "smart-trip:mock";
function loadSettings() {
  try {
    return { mode: "normal", latency: 700, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) };
  } catch {
    return { mode: "normal", latency: 700 };
  }
}

export const mockSettings = loadSettings();

export function setMockSettings(changes) {
  Object.assign(mockSettings, changes);
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(mockSettings));
  } catch {
    return;
  }
}
