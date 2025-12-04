import { useState, useEffect } from "react";
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2,
  // Trash2,
  // Edit3,
} from "lucide-react";
// import {
//   getMetadata,
//   updateMetadata,
//   deleteMetadata,
// } from "../utils/firestoreMetadata";
// import { deleteImageFromFirebase } from "../utils/storage";
import {
  // deleteMetadata,
  getMetadata,
  // storeImageDescription,
  // updateMetadata,
} from "../utils/firestore";
import { Drawer } from "antd";
import MetadataPanel from "./MetadataPanel";

const ImagePreview = ({ imageUrl, metadataId, onClose }) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const [metadata, setMetadata] = useState(null);
  const [resolution, setResolution] = useState({ width: null, height: null });
  // const [renameMode, setRenameMode] = useState(false);
  // const [newName, setNewName] = useState("");

  // ---------------------------
  //  LOAD METADATA
  // ---------------------------
  // console.log(metadataId, "metadataId");

  useEffect(() => {
    const load = async () => {
      const data = await getMetadata(metadataId);
      console.log("💩💩", data);

      setMetadata(data || {});
      // setNewName(data?.name || "");

      // Load resolution
      const img = new Image();
      img.src = imageUrl;
      img.onload = () => {
        setResolution({ width: img.width, height: img.height });
      };
    };

    load();
  }, [metadataId, imageUrl]);

  // ---------------------------
  //  ACTIONS
  // ---------------------------
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = metadata?.originalURL || imageUrl;
    link.download = metadata?.name || "image.jpg";
    link.click();
  };

  // const handleRename = async () => {
  //   await updateMetadata(metadataId, { name: newName });
  //   setMetadata({ ...metadata, name: newName });
  //   setRenameMode(false);
  // };

  // const handleDelete = async () => {
  //   const confirmDelete = window.confirm("Delete this image permanently?");
  //   if (!confirmDelete) return;

  //   await deleteMetadata(metadataId);
  //   await deleteImageFromFirebase(metadata?.fileName);

  //   onClose();
  // };

  // ---------------------------
  // CONTROLS
  // ---------------------------
  const handleZoomIn = () => setZoom((p) => Math.min(p + 0.25, 3));
  const handleZoomOut = () => setZoom((p) => Math.max(p - 0.25, 0.5));
  const handleRotate = () => setRotation((p) => (p + 90) % 360);
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  console.log(metadataId);
  console.log(metadata, metadata?.originalURL);

  // UI

  return (
    <div className="full-preview-wrapper">
      {/* HEADER */}
      <div className="preview-header">
        <div className="preview-title">
          {/* {renameMode ? (
              <input
                className="rename-input"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            ) : (
              metadata?.name
            )} */}
        </div>

        <div className="header-actions">
          {/* {renameMode ? (
            <button className="save-btn" onClick={handleRename}>
              Save
            </button>
          ) : (
            <button
              className="preview-control-btn"
              onClick={() => setRenameMode(true)}
            >
              <Edit3 size={18} />
            </button>
          )}

          <button
            className="preview-control-btn delete-btn"
            onClick={handleDelete}
          >
            <Trash2 size={18} />
          </button> */}

          <button className="preview-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
      </div>

      {/* BODY */}
      <div className="preview-body">
        {/* IMAGE VIEWER */}
        <div
          className="preview-left"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <img
            src={imageUrl}
            alt="Preview"
            className="preview-image"
            style={{
              transform: `
                scale(${zoom})
                rotate(${rotation}deg)
                translate(${position.x / zoom}px, ${position.y / zoom}px)
              `,
              cursor: zoom > 1 ? (isDragging ? "grabbing" : "grab") : "default",
            }}
            draggable={false}
          />
        </div>

        {/* METADATA PANEL */}
        <MetadataPanel resolution={resolution} metadata={metadata} />
      </div>

      {/* CONTROLS */}
      <div className="preview-controls">
        <div className="preview-controls-group">
          <button className="preview-control-btn" onClick={handleZoomOut}>
            <ZoomOut size={18} />
          </button>

          <span className="preview-zoom-level">{Math.round(zoom * 100)}%</span>

          <button className="preview-control-btn" onClick={handleZoomIn}>
            <ZoomIn size={18} />
          </button>
        </div>

        <div className="preview-controls-group">
          <button className="preview-control-btn" onClick={handleRotate}>
            <RotateCw size={18} />
          </button>

          <button className="preview-control-btn" onClick={handleReset}>
            <Maximize2 size={18} />
          </button>

          <button
            className="preview-control-btn preview-download-btn"
            onClick={handleDownload}
          >
            <Download size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImagePreview;
