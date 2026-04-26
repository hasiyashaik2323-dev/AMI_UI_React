import React, { useState } from "react";
import {
  DatePicker,
  Select,
  Row,
  Col,
  Button,
  Table,
  message,
  Spin,
  Pagination,
} from "antd";
import dayjs from "dayjs";
import OfficeComponent from "../NetworkHeirarichy/OfficeComponent";
import FloatingFormItem from "../Others/FloatingFormItem";

const { Option } = Select;

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

// 🔑 Token fetch function
const fetchToken = async () => {
  const tokenRes = await fetch(tokenUrl, {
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

  const tokenData = await tokenRes.json();
  if (tokenData.access_token) return tokenData.access_token;
  throw new Error("Failed to generate token");
};

const MdResetFailures = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState([]);

  // 🔽 Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleSubmit = async () => {
    if (!selectedDate || !selectedType) {
      message.warning("Please select both Date and Type");
      return;
    }

    setLoading(true);
    try {
      const token = await fetchToken();
      const formattedDate = dayjs(selectedDate).format("YYYYMMDD");

      const apiUrl =
        selectedType === "RNMC"
          ? `/api/server5/MDMS-0.0.1/WS/getRNMIMO_Report?Date=${formattedDate}&OfficeId=100-0&TOTAL_COUNT=100&draw=2&length=10&start=0`
          : `/api/server5/MDMS-0.0.1/WS/getNROMIMO_Report?Date=${formattedDate}&OfficeId=100-0&TOTAL_COUNT=100&draw=2&length=10&start=0`;

      const res = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();
      if (data.status && data.data) {
        setReportData(data.data);
        setCurrentPage(1); // reset to first page
        message.success("Data fetched successfully");
      } else {
        setReportData([]);
        message.error("Failed to fetch data");
      }
    } catch (error) {
      console.error(error);
      message.error("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "Zone", dataIndex: "Zone", key: "Zone" },
    { title: "SS Name", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "Account Number", dataIndex: "AccountNumber", key: "AccountNumber" },
    { title: "Customer Name", dataIndex: "CustomerName", key: "CustomerName" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Meter Read Date", dataIndex: "MeterReadDate", key: "MeterReadDate" },
  ];

  // 🔽 Pagination logic
  const totalEntries = reportData.length;
  const paginatedData = reportData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const renderFooter = () => {
    const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalEntries);
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0px",
        }}
      >
        <div>{`Showing entries ${start} to ${end} of ${totalEntries}`}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Pagination
            simple
            current={currentPage}
            pageSize={pageSize}
            total={totalEntries}
            onChange={(page) => setCurrentPage(page)}
          />
          <Select
            size="small"
            value={pageSize}
            onChange={(value) => {
              setPageSize(value);
              setCurrentPage(1);
            }}
            getPopupContainer={(triggerNode) => triggerNode.parentNode}
          >
            <Option value={10}>10 / page</Option>
            <Option value={20}>20 / page</Option>
            <Option value={30}>30 / page</Option>
            <Option value={50}>50 / page</Option>
          </Select>
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: "20px" }}>
      {/* 🔽 Filters */}
      <Row gutter={16}>
        <Col span={6}>
          <OfficeComponent />
        </Col>
        <Col span={6}>
          <FloatingFormItem label="Select Date" required value={selectedDate}>
            <DatePicker
              picker="date"
              format="DD-MMM-YYYY"
              style={{ width: "100%" }}
              value={selectedDate ? dayjs(selectedDate) : null}
              onChange={(date) => setSelectedDate(date)}
            />
          </FloatingFormItem>
        </Col>
        <Col span={6}>
          <FloatingFormItem label="Type" required value={selectedType}>
            <Select
              style={{ width: "100%" }}
              value={selectedType}
              onChange={(value) => setSelectedType(value)}
              placeholder="Select type"
            >
              <Option value="NRMC">NRMC</Option>
              <Option value="RNMC">RNMC</Option>
            </Select>
          </FloatingFormItem>
        </Col>
        <Col span={6}>
          <Button type="primary" onClick={handleSubmit} className="mdms-export-buttons">
            Submit
          </Button>
        </Col>
      </Row>

      {/* 🔽 Table */}
      <Row style={{ marginTop: 20 }}>
        <Col span={24}>
          {loading ? (
            <Spin tip="Loading..." />
          ) : (
            <Table
              className="custom-table"
              columns={columns}
              dataSource={paginatedData}
              rowKey={(record, index) =>
                record.SNo || record.AccountNumber || index
              }
              pagination={false}
              scroll={{ x: "max-content" }}
              bordered
              loading={loading}
              footer={renderFooter}
            />
          )}
        </Col>
      </Row>
    </div>
  );
};

export default MdResetFailures;
