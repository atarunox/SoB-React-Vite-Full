import {campaignStorage} from '../utils/campaignStorage.js';
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { doc, db } from '../firebase/campaignDb';
import { setDoc, onSnapshot } from 'firebase/firestore';

const WorldContext = createContext();

const STORAGE_KEY = 'sob_world';
const DEFAULT_WORLD = 'City of the Ancients';

function loadSavedWorld() {
  try {
    return campaignStorage.getItem(STORAGE_KEY) || DEFAULT_WORLD;
  } catch {
    return DEFAULT_WORLD;
  }
}

export function WorldProvider({ children }) {
  const [world, setCurrentWorld] = useState(loadSavedWorld);
  const setWorld = useCallback(name => {
    if (!name) return;
    setCurrentWorld(name);
    if (!db?.localMode) {
      setDoc(doc(db, 'shared', 'world'), { name }, { merge: true }).catch(err =>
        console.error('Error updating world in Firestore:', err));
    }
  }, []);

  // Firestore listener
  useEffect(() => {
    if (!db?.localMode) {
      const worldDocRef = doc(db, 'shared', 'world');
      return onSnapshot(worldDocRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data?.name) setCurrentWorld(data.name);
        }
      });
    }
  }, []);

  // Save to campaignStorage when world changes
  useEffect(() => {
    try {
      campaignStorage.setItem(STORAGE_KEY, world);
    } catch { /* quota or private mode */ }

  }, [world]);

  return (
    <WorldContext.Provider value={{ world, setWorld }}>
      {children}
    </WorldContext.Provider>
  );
}

export function useWorld() {
  return useContext(WorldContext);
}
