import { getImageDimensions } from "./getImageDimension";

export const buildMetadata = async (file, urls, fileName) => {
  // file = originalFileObj
  // urls = { originalURL, smallURL, largeURL }

  const { width, height } = await getImageDimensions(file);

  const metadata = {
    name: file.name,
    nameLowercase: file.name.toLowerCase(),

    extension: file.name.split(".").pop(),
    mimeType: file.type,
    size: file.size,

    width,
    height,

    fileName,
    originalURL: urls.originalURL,

    lastModified: file.lastModified,
  };

  return metadata;
};
