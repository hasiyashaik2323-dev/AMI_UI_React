import React, { useState } from "react";
import { Upload, Button, Table, Space, message } from "antd";
import { UploadOutlined, DownloadOutlined, SendOutlined, EyeOutlined } from "@ant-design/icons";
import * as XLSX from "xlsx";

const BulkUploadForm = ({ bulkuploadtype, handleDownloadSample }) => {
  const [fileList, setFileList] = useState([]);
  const [previewData, setPreviewData] = useState([]);
  const [uploadHistory, setUploadHistory] = useState([]);

  // 🔹 Generate unique transactionId
  const generateTransactionId = () => {
    const now = new Date();
    return (
      now.getFullYear().toString() +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0") +
      String(now.getHours()).padStart(2, "0") +
      String(now.getMinutes()).padStart(2, "0") +
      String(now.getSeconds()).padStart(2, "0") +
      String(now.getMilliseconds()).padStart(3, "0")
    );
  };

  // 🔹 Get access token (inline fetch, no state needed)
  const fetchAccessToken = async () => {
    try {
      const response = await fetch("/api/server2/AMI-0.0.1/oauth/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "password",
          username: "Admin",
          password: "Admin@123",
          client_id: "fooClientId",
          client_secret: "secret",
        }),
      });
      if (!response.ok) throw new Error("Failed to authenticate");
      const data = await response.json();
      return data.access_token;
    } catch {
      message.error("Authentication failed");
      return null;
    }
  };

  // 🔹 SEND - Upload file
  const handleSend = async () => {
    if (fileList.length === 0) {
      message.error("Please upload a file first");
      return;
    }

    const token = await fetchAccessToken();
    if (!token) return;

    const transactionId = generateTransactionId();
    const formData = new FormData();
    formData.append("file", fileList[0]);

    try {
      const response = await fetch(
        `/api/server2/AMI-0.0.1/MC/Bulkupload?bulkUploadType=${bulkuploadtype}&transactionId=${transactionId}&userId=pratyusha`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      const result = await response.json();
      let totalCount = 0, successCount = 0, errorCount = 0;

      if (typeof result === "string") {
        totalCount = parseInt(result.match(/totalRecordCount::::(\d+)/)?.[1] || 0, 10);
        errorCount = parseInt(result.match(/totalErrorCount::(\d+)/)?.[1] || 0, 10);
        successCount = parseInt(result.match(/totalSuccessCount::::(\d+)/)?.[1] || 0, 10);
      }

      setUploadHistory((prev) => [
        ...prev,
        {
          key: prev.length + 1,
          transactionId,
          userId: "pratyusha",
          fileName: fileList[0].name,
          totalCount,
          successCount,
          errorCount,
        },
      ]);

      message.success("File uploaded successfully!");
      setFileList([]);
      setPreviewData([]);
    } catch {
      message.error("Upload failed");
    }
  };

  // 🔹 VIEW - Excel preview
  const handleView = () => {
    if (fileList.length === 0) {
      message.error("Please upload a file first");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        setPreviewData(
          jsonData.map((row, index) => ({
            key: index + 1,
            ...row,
          }))
        );
        message.success("Excel data loaded into preview");
      } catch {
        message.error("Failed to parse Excel file");
      }
    };
    reader.readAsArrayBuffer(fileList[0]);
  };

  // ✅ Dynamic columns for preview
  const previewColumns = previewData.length
    ? Object.keys(previewData[0]).map((key) => ({
        title: key,
        dataIndex: key,
        key,
      }))
    : [];

  const uploadColumns = [
    { title: "Transaction ID", dataIndex: "transactionId", key: "transactionId" },
    { title: "User", dataIndex: "userId", key: "userId" },
    { title: "File Name", dataIndex: "fileName", key: "fileName" },
    { title: "Total", dataIndex: "totalCount", key: "totalCount" },
    { title: "Success", dataIndex: "successCount", key: "successCount" },
    { title: "Error", dataIndex: "errorCount", key: "errorCount" },
  ];

  return (
    <div style={{ padding: 20 }}>
      {/* File Uploader */}
      <Upload.Dragger
        multiple={false}
        fileList={fileList}
        beforeUpload={(file) => {
          setFileList([file]);
          return false;
        }}
        onRemove={() => setFileList([])}
        accept=".xls,.xlsx"
      >
        <p className="ant-upload-drag-icon" style={{ fontSize: 20, height: 10, margin: "1px 0 5px" }}>
          <UploadOutlined style={{ color: "#3e5c76" }} />
        </p>
        <p className="ant-upload-text" style={{ fontSize: 12, marginTop: 30 }}>
          Drop files here or click to upload
        </p>
      </Upload.Dragger>

      {/* Action Buttons */}
      <Space style={{ marginBottom: 20, marginTop: 10 }}>
        <Button style={{ backgroundColor: "#3e5c76", color: "#fff" }} icon={<EyeOutlined />} onClick={handleView}>
          VIEW
        </Button>
        <Button style={{ backgroundColor: "#3e5c76", color: "#fff" }} icon={<DownloadOutlined />} onClick={handleDownloadSample}>
          DOWNLOAD SAMPLE FILE
        </Button>
        <Button style={{ backgroundColor: "#3e5c76", color: "#fff" }} icon={<SendOutlined />} onClick={handleSend}>
          SEND
        </Button>
      </Space>

      {/* Excel Preview */}
      {previewData.length > 0 && (
        <Table
          columns={previewColumns}
          dataSource={previewData}
          bordered
          pagination={{ pageSize: 5 }}
          title={() => "Excel Preview"}
          style={{ marginBottom: 30 }}
        />
      )}

      {/* Upload History */}
      {uploadHistory.length > 0 && (
        <Table
          columns={uploadColumns}
          dataSource={uploadHistory}
          bordered
          pagination={{ pageSize: 5 }}
          title={() => "Upload History"}
        />
      )}
    </div>
  );
};

export default BulkUploadForm;
