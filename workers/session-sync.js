import { clearSession, loadSession, saveSession } from '../services/session-store.js';

let activeSession = null;

export const sessionSyncWorker = {
  onOpen() {
    activeSession = loadSession();
    return activeSession;
  },

  onMessage(message) {
    if (!message || typeof message !== 'object') return null;
    if (message.type === 'session:update' && message.session) {
      activeSession = message.session;
      saveSession(activeSession);
      return activeSession;
    }
    if (message.type === 'session:clear') {
      activeSession = null;
      clearSession();
      return null;
    }
    return activeSession;
  },

  onClose() {
    if (activeSession) saveSession(activeSession);
    activeSession = null;
  },
};

export default sessionSyncWorker;
