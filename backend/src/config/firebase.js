import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

/** Turns the base64 environment variable back into the service account object. */
function readServiceAccount() {
  const encoded = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  if (!encoded) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_BASE64 is not set. See .env.example.");
  }
  try {
    return JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_BASE64 is not valid base64-encoded JSON.");
  }
}

/** Connects on first use and reuses the same connection afterwards. */
export function getDb() {
  if (getApps().length === 0) {
    // The local Firestore emulator needs no credentials.
    const options = process.env.FIRESTORE_EMULATOR_HOST
      ? { projectId: "demo-task-tracker" }
      : { credential: cert(readServiceAccount()) };
    initializeApp(options);
  }
  return getFirestore();
}
