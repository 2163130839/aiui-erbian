const STORAGE_KEY = 'erbian-jingjiang.session.v1';

function platformStorage() {
  return typeof globalThis !== 'undefined' ? globalThis.wx : undefined;
}

export function loadSession() {
  try {
    const storage = platformStorage();
    if (storage && typeof storage.getStorageSync === 'function') {
      return storage.getStorageSync(STORAGE_KEY) || null;
    }
    if (typeof localStorage !== 'undefined') {
      const serialized = localStorage.getItem(STORAGE_KEY);
      return serialized ? JSON.parse(serialized) : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function saveSession(session) {
  try {
    const storage = platformStorage();
    if (storage && typeof storage.setStorageSync === 'function') {
      storage.setStorageSync(STORAGE_KEY, session);
      return true;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function clearSession() {
  try {
    const storage = platformStorage();
    if (storage && typeof storage.removeStorageSync === 'function') {
      storage.removeStorageSync(STORAGE_KEY);
      return true;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}
