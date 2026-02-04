"use client";

import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { firebaseConfig } from "./config";

// Use automatic initialization if possible, otherwise use config
export const firebaseApp =
    getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);

// Temporarily removing emulator connection to avoid build errors
/*
if (typeof window !== "undefined" && window.location.hostname === "localhost") {
  // connectAuthToEmulator(auth, "http://localhost:9099");
  // connectFirestoreToEmulator(db, "localhost", 8080);
  // connectStorageToEmulator(storage, "localhost", 9199);
}
*/
