import { useState, useRef } from "react";
import { Upload, Typography, message } from "antd";
import { LockTwoTone } from "@ant-design/icons";
import { getImageURLs, uploadImageToFirebase } from "../utils/storage";
import Gallery from "./Gallery";
import "./upload.css";
import { uploadMetaData } from "../utils/firestore";
import { buildMetadata } from "../utils/createMetadata";
import { FileUpIcon, FolderUp } from "lucide-react";

const { Text, Title } = Typography;

const UploadGallery = () => {
  const uploadedFiles = useRef(new Set()); // FIX: Prevent duplicate uploads
  const [fileList, setFileList] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});

  const handleChange = async ({ fileList: newList }) => {
    // FIX: Prevent duplicate files (folder upload triggers many onChange events)
    const filesToUpload = newList.filter((file) => {
      if (!file.originFileObj) return false;

      const path = file.originFileObj.webkitRelativePath || file.name;

      if (uploadedFiles.current.has(path)) {
        return false; // skip duplicate
      }

      uploadedFiles.current.add(path); // remember uploaded file
      return true;
    });

    if (filesToUpload.length === 0) {
      setFileList(newList);
      return;
    }

    // Mark uploading
    setFileList(
      newList.map((f) =>
        filesToUpload.some((u) => u.uid === f.uid)
          ? { ...f, status: "uploading" }
          : f
      )
    );

    // Upload all selected files
    const uploadPromises = filesToUpload.map(async (file) => {
      try {
        const result = await uploadImageToFirebase(
          file.originFileObj,
          (progress) => {
            setUploadProgress((prev) => ({
              ...prev,
              [file.uid]: progress,
            }));
          }
        );

        const urls = await getImageURLs(result.fileName);

        const metadata = await buildMetadata(
          file.originFileObj,
          urls,
          result.fileName
        );

        const metadataId = await uploadMetaData(metadata);

        return {
          uid: file.uid,
          id: metadataId,
          status: "done",
          name: metadata.name,
          url: urls.originalURL,
          originalURL: urls.originalURL,
          smallURL: urls.smallURL,
          largeURL: urls.largeURL,
        };
      } catch (err) {
        console.error("Upload failed:", err);
        message.error(`Failed to upload ${file.name}`);
        return { uid: file.uid, status: "error" };
      }
    });

    const results = await Promise.all(uploadPromises);

    setFileList((prev) =>
      prev
        .map((f) => {
          const result = results.find((r) => r.uid === f.uid);
          if (!result) return f;
          if (result.status === "error") return null;
          return { ...f, ...result };
        })
        .filter(Boolean)
    );

    const successCount = results.filter((r) => r.status === "done").length;
    if (successCount > 0) message.success(`${successCount} image(s) uploaded!`);
  };

  const beforeUpload = (file) => {
    if (!file.type.startsWith("image/")) {
      message.error("Only image files allowed!");
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > 10) {
      message.error("Image must be smaller than 10MB");
      return Upload.LIST_IGNORE;
    }
    return false; // prevent auto upload
  };

  const showUploader = fileList.length === 0;

  return showUploader ? (
    <div className="UploadGallery-container">
      <div className="UploadGallery-card fade-in">
        <div className="compress-header">
          <Title level={1} className="compress-title">
            Upload Images
          </Title>
          <Text className="compress-subtitle">
            You can see Images in Gallery and Preview it
          </Text>
        </div>
        <div className="upload-container">
          <Upload.Dragger
            multiple
            showUploadList={false}
            onChange={handleChange}
            beforeUpload={beforeUpload}
            fileList={fileList}
            accept="image/*"
          >
            <div className="upload-icon-box">
              <FileUpIcon className="upload-icon" />
            </div>
            <Text className="upload-text-main">
              <b>Drop your files here</b>
            </Text>
            <Text className="upload-text-sub">
              or <strong>click</strong> to browse
            </Text>
            <Text className="upload-formats">
              Supports: <i>JPG, PNG, WebP, GIF</i> (Max 5MB per file)
            </Text>
          </Upload.Dragger>
          {/*  */}
          <Upload.Dragger
            multiple
            directory
            webkitdirectory
            showUploadList={false}
            onChange={handleChange}
            beforeUpload={beforeUpload}
            fileList={fileList}
            accept="image/*"
          >
            <div className="upload-icon-box">
              <FolderUp className="upload-icon" />
            </div>
            <Text className="upload-text-main">
              <b>Drop your folders here</b>
            </Text>
            <Text className="upload-text-sub">
              or <strong>click</strong> to browse
            </Text>
            <Text className="upload-formats">
              Supports: <i>JPG, PNG, WebP, GIF</i> (Max 5MB per file)
            </Text>
          </Upload.Dragger>
        </div>
        <div className="compress-footer">
          <Text className="footer-text">
            <LockTwoTone className="footer-icon" /> Your images will store
            safely and securely using
            <strong className="footer-brand"> Google Cloud Storage</strong>.
          </Text>
        </div>
      </div>
      {/* // */}
      <div className="info-section fade-in">
        <h2 className="info-title">About This Tool</h2>
        <p className="info-text">
          This tool allows you to upload images, view them instantly in a
          gallery, and preview them in high resolution. For every file you
          upload, the system generates two thumbnails — one optimized for the
          gallery and one for full image preview — ensuring a fast and seamless
          experience.
        </p>
        <h3 className="info-subtitle">Smart Metadata Extraction</h3>
        <p className="info-text">
          Every uploaded image is processed to extract technical metadata such
          as resolution, dimensions, file size, format and last edited. This
          gives you complete visibility into the details of your images.
        </p>
        <h3 className="info-subtitle">AI-Generated Image Descriptions</h3>
        <p className="info-text">
          Our system uses an advanced AI model to automatically analyze your
          image and generate an accurate, human-readable description. This helps
          with accessibility, SEO, organization, and quick identification.
        </p>
        <h3 className="info-subtitle">How It Works Behind the Scenes</h3>
        <p className="info-text">
          • All image previews are generated on Googles cloud server for speed
          and privacy. <br></br> •Thumbnails are created using optimized image
          librarys like sharp <br></br>• Metadata and smart descriptions are
          stored securely in Firestore. <br></br>• All images are hosted using
          Google Cloud Storage.
        </p>
        <h3 className="info-subtitle">Privacy & Safety</h3>
        <p className="info-text">
          Your files stay secure. Only the generated URLs and metadata are
          stored, with the help of Google's Firebase.
        </p>
      </div>
    </div>
  ) : (
    <Gallery
      fileList={fileList}
      setFileList={setFileList}
      uploadProgress={uploadProgress}
      handleChange={handleChange}
      beforeUpload={beforeUpload}
    />
  );
};

export default UploadGallery;
