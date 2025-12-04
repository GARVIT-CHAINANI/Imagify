import { getFunctions, httpsCallable } from "firebase/functions";

import { db } from "../service/firebase";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

// MAIN COLLECTION
const metadataCollection = collection(db, "metadata");
const descriptionCollection = collection(db, "description");

const functions = getFunctions();
const generateImageDescription = httpsCallable(
  functions,
  "generateImageDescription"
);

/**
 * Add metadata document
 */
export const uploadMetaData = async (data) => {
  try {
    const docRef = await addDoc(metadataCollection, {
      ...data,
      uploadedAt: serverTimestamp(),
    });

    return docRef.id;
  } catch (error) {
    console.error("Error uploading metadata:", error);
    throw error;
  }
};

/**
 * Update an existing metadata document
 */
export const updateMetadata = async (id, updates) => {
  try {
    const docRef = doc(db, "metadata", id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.error("Error updating metadata:", error);
    throw error;
  }
};

/**
 * Delete metadata by ID
 */
export const deleteMetadata = async (id) => {
  try {
    const docRef = doc(db, "metadata", id);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error("Error deleting metadata:", error);
    throw error;
  }
};

/**
 * Get metadata by ID
 */
export const getMetadata = async (id) => {
  try {
    console.log("checking..", id);

    const docRef = doc(db, "metadata", id);
    const docSnap = await getDoc(docRef);

    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
  } catch (error) {
    console.error("Error getting metadata:", error);
    throw error;
  }
};

/**
 * Get all metadata documents
 */
export const getAllMetadata = async () => {
  try {
    const querySnapshot = await getDocs(metadataCollection);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error("Error getting all metadata:", error);
    throw error;
  }
};

/**
 * Query metadata by field value
 */
export const getMetadataByField = async (field, value) => {
  try {
    const q = query(metadataCollection, where(field, "==", value));
    const snap = await getDocs(q);

    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error querying metadata:", error);
    throw error;
  }
};

/**
 * Search metadata by name (case insensitive)
 */
export const searchMetadataByName = async (text) => {
  try {
    const q = query(
      metadataCollection,
      where("nameLowercase", ">=", text.toLowerCase()),
      where("nameLowercase", "<=", text.toLowerCase() + "~")
    );

    const snap = await getDocs(q);
    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Search error:", error);
    throw error;
  }
};

/**
 * Get metadata sorted (e.g., by uploadedAt)
 */
export const getMetadataSorted = async (field, direction = "desc") => {
  try {
    const q = query(metadataCollection, orderBy(field, direction));
    const snap = await getDocs(q);

    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Sorting error:", error);
    throw error;
  }
};

/**
 * Paginated metadata query (infinite scroll)
 */
export const getMetadataPaginated = async (pageSize = 10, lastDoc = null) => {
  try {
    let q;

    if (lastDoc) {
      q = query(
        metadataCollection,
        orderBy("uploadedAt", "desc"),
        startAfter(lastDoc),
        limit(pageSize)
      );
    } else {
      q = query(
        metadataCollection,
        orderBy("uploadedAt", "desc"),
        limit(pageSize)
      );
    }

    const snap = await getDocs(q);

    return {
      data: snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })),
      lastVisible: snap.docs[snap.docs.length - 1] || null,
    };
  } catch (error) {
    console.error("Pagination error:", error);
    throw error;
  }
};

// gemini desc storing

export const storeImageDescription = async (imageId, imageUrl) => {
  try {
    // Call the cloud function
    const res = await generateImageDescription({ imageUrl });

    // Extract description
    const description = res.data.description;

    // Store in Firestore
    await setDoc(doc(descriptionCollection, imageId), {
      description,
      createdAt: serverTimestamp(),
    });

    return true;
  } catch (error) {
    console.error("Error storing image description:", error);
    throw error;
  }
};

export const getImageDescription = async (imageId) => {
  const snap = await getDoc(doc(descriptionCollection, imageId));
  return snap.exists() ? snap.data() : null;
};
