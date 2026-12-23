// Remembers small preferences in this browser. Works without storage too (private mode).
export function loadSetting(name, allowed) {
  try {
    const value = localStorage.getItem(`tasks-${name}`);
    return allowed.includes(value) ? value : null;
  } catch {
    return null;
  }
}

export function saveSetting(name, value) {
  try {
    localStorage.setItem(`tasks-${name}`, value);
  } catch {
    // Not saved: the default is used next time.
  }
}
