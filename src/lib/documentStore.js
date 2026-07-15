export const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('CarverseDocsDB', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('documents')) {
        db.createObjectStore('documents');
      }
    };
  });
};

export const saveDocument = async (dealKey, base64Data) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['documents'], 'readwrite');
    const store = transaction.objectStore('documents');
    const request = store.put(base64Data, dealKey);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getDocument = async (dealKey) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['documents'], 'readonly');
    const store = transaction.objectStore('documents');
    const request = store.get(dealKey);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};
