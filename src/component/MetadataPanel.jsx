import { Button } from "antd";
import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { getImageDescription, storeImageDescription } from "../utils/firestore";

import loading from "../assets/aiLoading.gif";

const MetadataPanel = ({ metadata, resolution }) => {
  const [descriptionContent, setDescriptionContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    if (!metadata?.id) return;

    const loadDescription = async () => {
      setIsInitialLoading(true);

      const data = await getImageDescription(metadata.id);
      setDescriptionContent(data?.description || "");

      setIsInitialLoading(false);
    };

    loadDescription();
  }, [metadata?.id]);

  const descriptionGenrateHandler = async () => {
    setIsLoading(true);
    try {
      await storeImageDescription(metadata?.id, metadata?.originalURL);

      const data = await getImageDescription(metadata?.id);
      setDescriptionContent(data?.description || "");
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  console.log(descriptionContent);
  console.log(isLoading);

  return (
    <div className="preview-right">
      <div className="metadata">
        <h3>Image Details</h3>

        <div className="meta-item">
          <strong>Name:</strong> {metadata?.name}
        </div>

        <div className="meta-item">
          <strong>Extension:</strong> {metadata?.extension}
        </div>

        <div className="meta-item">
          <strong>MIME Type:</strong> {metadata?.mimeType}
        </div>

        <div className="meta-item">
          <strong>File Size:</strong> {(metadata?.size / 1024).toFixed(1)} KB
        </div>

        <div className="meta-item">
          <strong>Dimensions:</strong> {metadata?.width} × {metadata?.height}
        </div>

        <div className="meta-item">
          <strong>Resolution:</strong> {resolution.width} × {resolution.height}
        </div>

        <div className="meta-item">
          <strong>Last Modified:</strong>{" "}
          {metadata?.lastModified
            ? new Date(metadata.lastModified).toLocaleString()
            : "—"}
        </div>

        <div className="meta-item">
          <strong>Uploaded:</strong>{" "}
          {metadata?.uploadedAt?.seconds
            ? new Date(metadata.uploadedAt.seconds * 1000).toLocaleString()
            : "—"}
        </div>

        <div className="meta-item">
          <strong>Storage Path:</strong> {metadata?.fileName}
        </div>

        <div className="meta-item">
          <strong>Original URL:</strong>{" "}
          <a href={metadata?.originalURL} target="_blank" rel="noreferrer">
            <ExternalLink size={16} />
          </a>
        </div>
      </div>

      <div className="description-container">
        {isLoading || isInitialLoading ? (
          <div className="description-loading">
            <img src={loading} alt="Loading..." className="loading-gif" />
          </div>
        ) : !descriptionContent ? (
          <div className="description-empty">
            <Button
              onClick={descriptionGenrateHandler}
              className="description-btn"
            >
              <svg
                className="ai-icon"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>

              <span className="btn-shine"></span>
              <span className="btn-text">Generate Description</span>
            </Button>

            <p className="description-prompt">
              Use AI to generate a detailed description of this image
            </p>
          </div>
        ) : (
          <div className="description-content">
            <div className="description-header">
              <div className="ai-badge">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
                <span>AI Generated</span>
              </div>
              <h3>Description</h3>
            </div>
            <p className="description-text">{descriptionContent}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MetadataPanel;
