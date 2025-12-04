// storage.js
import { storage } from "../service/firebase";
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

/**
 * Upload image to Firebase Storage
 * @param {File} file
 * @param {Function} onProgress
 * @returns {Promise<{ fileName: string, originalURL: string }>}
 */
export const uploadImageToFirebase = (file, onProgress) => {
  return new Promise((resolve, reject) => {
    // REMOVE folder structure always
    const cleanName = file.name.replace(/\s+/g, "_");
    const fileName = `${Date.now()}_${cleanName}`;

    const storageRef = ref(storage, `originals/${fileName}`);

    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) onProgress(progress);
      },
      reject,
      async () => {
        const originalURL = await getDownloadURL(uploadTask.snapshot.ref);
        resolve({ fileName, originalURL });
      }
    );
  });
};

/**
 * Delete image from Firebase Storage (deletes original + all thumbnails)
 */
export const deleteImageFromFirebase = async (imageUrl) => {
  try {
    const imagePath = getImagePathFromUrl(imageUrl);
    if (!imagePath) return;

    // Extract fileName from path
    const fileName = imagePath.split("/").pop();

    // Delete original
    const originalRef = ref(storage, `originals/${fileName}`);
    await deleteObject(originalRef).catch((err) =>
      console.warn("Original delete failed:", err)
    );

    // Delete thumbnails (don't fail if they don't exist)
    const smallRef = ref(storage, `thumbnails/256/${fileName}`);
    await deleteObject(smallRef).catch((err) =>
      console.warn("Small thumbnail delete failed:", err)
    );

    const largeRef = ref(storage, `thumbnails/1024/${fileName}`);
    await deleteObject(largeRef).catch((err) =>
      console.warn("Large thumbnail delete failed:", err)
    );
  } catch (error) {
    console.error("Delete error:", error);
    throw error;
  }
};

/**
 * Extract storage path from Firebase download URL
 */
const getImagePathFromUrl = (url) => {
  try {
    const decodedUrl = decodeURIComponent(url);
    const matches = decodedUrl.match(/\/o\/(.+?)\?/);
    return matches ? matches[1] : null;
  } catch {
    return null;
  }
};

/**
 * Upload multiple images
 */
export const uploadMultipleImages = async (files, onProgress) => {
  const uploadPromises = files.map((file, index) =>
    uploadImageToFirebase(file, (progress) => {
      if (onProgress) {
        const overallProgress = ((index + progress / 100) / files.length) * 100;
        onProgress(overallProgress);
      }
    })
  );

  return Promise.all(uploadPromises);
};

/**
 * Get original + thumbnail URLs with retry logic
 * Waits for Cloud Function to generate thumbnails
 */
export const getImageURLs = async (
  fileName,
  maxRetries = 10,
  delayMs = 1500
) => {
  try {
    const originalRef = ref(storage, `originals/${fileName}`);
    const smallRef = ref(storage, `thumbnails/256/${fileName}`);
    const largeRef = ref(storage, `thumbnails/1024/${fileName}`);

    // Get original URL immediately
    const originalURL = await getDownloadURL(originalRef);

    // Try to get thumbnail URLs with retry logic
    let smallURL = originalURL; // fallback
    let largeURL = originalURL; // fallback

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        [smallURL, largeURL] = await Promise.all([
          getDownloadURL(smallRef),
          getDownloadURL(largeRef),
        ]);
        // Success! Break out of retry loop
        break;
      } catch (error) {
        if (attempt < maxRetries - 1) {
          // Wait before retrying
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        } else {
          // Final attempt failed, use original as fallback
          console.warn("Thumbnails not ready, using original:", error);
        }
      }
    }

    return { originalURL, smallURL, largeURL };
  } catch (error) {
    console.error("Error fetching image URLs:", error);
    throw error;
  }
};
