import {
  Upload,
  Card,
  Button,
  Progress,
  Row,
  Col,
  Space,
  Tag,
  Typography,
  message,
  Skeleton,
  Drawer,
} from "antd";
import {
  DeleteOutlined,
  DownloadOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { deleteImageFromFirebase } from "../utils/storage";
import { useState } from "react";
import ImagePreview from "./ImagePreview";

const { Text, Title } = Typography;

const Gallery = ({
  fileList,
  setFileList,
  uploadProgress,
  handleChange,
  beforeUpload,
}) => {
  const [clickedURL, setClickedURL] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  const handleDelete = async (file) => {
    try {
      if (file.url) await deleteImageFromFirebase(file.url);

      setFileList((prev) => prev.filter((item) => item.uid !== file.uid));
      message.success("Removed");
    } catch (error) {
      console.error(error);
      message.error("Failed to delete");
    }
  };

  const handleDownload = (file) => {
    if (!file.url) return;

    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name;
    link.click();
  };

  const openPreview = (file) => {
    setClickedURL(file.largeURL);
    setSelectedImage(file);
  };

  const handleClose = () => {
    setClickedURL("");
    setSelectedImage(null);
  };

  console.log(clickedURL);

  console.log(selectedImage);

  return (
    <>
      <section className="gallery-container">
        <Card className="gallery-card">
          <div className="gallery-header">
            <div>
              <Title level={3}>Gallery ({fileList.length} images)</Title>

              <Tag
                color={
                  fileList.every((f) => f.status === "done")
                    ? "success"
                    : "processing"
                }
              >
                {fileList.every((f) => f.status === "done")
                  ? "All Uploaded"
                  : "Uploading..."}
              </Tag>
            </div>
            <Upload
              onChange={handleChange}
              fileList={fileList}
              beforeUpload={beforeUpload}
              showUploadList={false}
              accept="image/*"
              multiple
            >
              <Button type="primary" icon={<PlusOutlined />}>
                Add More
              </Button>
            </Upload>
          </div>

          <Row gutter={[16, 16]}>
            {fileList.map((file) => {
              const isUploading = file.status === "uploading";
              const isUploaded = file.status === "done";
              const progress = uploadProgress[file.uid] || 0;

              return (
                <Col xs={24} sm={12} md={8} lg={6} key={file.uid}>
                  <Card hoverable className="gallery-item-card">
                    <div onClick={() => openPreview(file)}>
                      {!file.smallURL ? (
                        <Skeleton.Image className="skeleton" active />
                      ) : (
                        <img src={file.smallURL} alt="" srcSet="" />
                      )}
                      <div className="gallery-item-info">
                        <Text strong>{file.name}</Text>
                      </div>
                    </div>
                    {isUploading && <Progress percent={Math.round(progress)} />}

                    <Space className="gallery-item-actions" size="small">
                      {isUploaded && (
                        <Button
                          type="text"
                          size="small"
                          icon={<DownloadOutlined />}
                          onClick={() => handleDownload(file)}
                        />
                      )}

                      <Button
                        type="text"
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(file)}
                        disabled={isUploading}
                      />
                    </Space>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </Card>

        <Drawer
          open={clickedURL}
          width={"100%"}
          closable={false}
          destroyOnHidden
          mask={{ blur: false }}
        >
          <ImagePreview
            imageUrl={clickedURL}
            metadataId={selectedImage?.id}
            onClose={handleClose}
          />
        </Drawer>
      </section>
    </>
  );
};

export default Gallery;
