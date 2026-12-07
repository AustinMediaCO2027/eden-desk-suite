import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";

export type PersistentDocumentType = "invoice" | "quote" | "letterhead" | "purchase-order";

export const documentDraftKey = (
  type: PersistentDocumentType,
  userId: string,
  companyId: string,
) => `eden-document-draft:v1:${userId}:${companyId}:${type}`;

const readDraft = <T,>(key: string): T | null => {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) as T : null;
  } catch {
    return null;
  }
};

/**
 * Keeps one active draft per document type, owner, and company on this device.
 * Saved or deliberately cancelled forms are cleared explicitly by the caller.
 */
export const usePersistentDraft = <T,>(
  type: PersistentDocumentType,
  userId?: string,
  companyId?: string,
): [T | null, Dispatch<SetStateAction<T | null>>, () => void] => {
  const storageKey = userId && companyId ? documentDraftKey(type, userId, companyId) : null;
  const [draft, setDraft] = useState<T | null>(null);
  const loadedKey = useRef<string | null>(null);

  useEffect(() => {
    if (!storageKey) {
      loadedKey.current = null;
      setDraft(null);
      return;
    }

    if (loadedKey.current !== storageKey) {
      loadedKey.current = storageKey;
      setDraft(readDraft<T>(storageKey));
      return;
    }

    if (draft !== null) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(draft));
      } catch {
        // Keep the in-memory form usable if browser storage is unavailable or full.
      }
    }
  }, [draft, storageKey]);

  const clearDraft = useCallback(() => {
    if (storageKey) {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // The visible form can still be closed when browser storage is unavailable.
      }
    }
    setDraft(null);
  }, [storageKey]);

  return [draft, setDraft, clearDraft];
};
