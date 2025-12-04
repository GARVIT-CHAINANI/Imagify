import { setGlobalOptions } from "firebase-functions/v2";
import { onObjectFinalized } from "firebase-functions/v2/storage";
import { initializeApp } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";
import { onCall } from "firebase-functions/v2/https";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { defineSecret } from "firebase-functions/params";
import * as logger from "firebase-functions/logger";
import path from "path";
import sharp from "sharp";
import { Buffer } from "node:buffer";

initializeApp({
  storageBucket: "image-gallery-21b11.firebasestorage.app",
});

setGlobalOptions({ maxInstances: 10 });

export const generateThumbnails = onObjectFinalized(
  {
    bucket: "image-gallery-21b11.firebasestorage.app",
    cpu: 2,
  },
  async (event) => {
    const fileBucket = event.data.bucket;
    const filePath = event.data.name;
    const contentType = event.data.contentType;

    if (!contentType || !contentType.startsWith("image/")) return null;
    if (!filePath.startsWith("originals/")) return null;

    const fileName = path.basename(filePath);
    const bucket = getStorage().bucket(fileBucket);
    const [imageBuffer] = await bucket.file(filePath).download();
    const metadata = { contentType };

    try {
      const thumb256 = await sharp(imageBuffer)
        .resize(256, 256, { fit: "inside", withoutEnlargement: true })
        .toBuffer();
      await bucket
        .file(`thumbnails/256/${fileName}`)
        .save(thumb256, { metadata });

      const thumb1024 = await sharp(imageBuffer)
        .resize(1024, 1024, { fit: "inside", withoutEnlargement: true })
        .toBuffer();
      await bucket
        .file(`thumbnails/1024/${fileName}`)
        .save(thumb1024, { metadata });

      return null;
    } catch (err) {
      logger.error("Thumbnail error:", err);
      throw err;
    }
  }
);

// GEMINI
const GEMINI_KEY = defineSecret("GEMINI_KEY");

export const generateImageDescription = onCall(
  { secrets: [GEMINI_KEY] },
  async (request) => {
    const { imageUrl } = request.data;

    const genAI = new GoogleGenerativeAI(GEMINI_KEY.value());

    // Fetch image
    const res = await fetch(imageUrl);
    if (!res.ok) throw new Error("Image fetch failed");

    const contentType = res.headers.get("content-type") || "image/jpeg";

    const buffer = await res.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite",
    });

    // Generate description
    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: contentType,
          data: base64,
        },
      },
      "Describe this image in detail.",
    ]);

    return { description: result.response.text() };
  }
);
