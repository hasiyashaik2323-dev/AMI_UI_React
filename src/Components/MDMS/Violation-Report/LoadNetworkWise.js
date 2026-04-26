import React, { useState } from "react";
import {
  Row,
  Col,
  DatePicker,
  Button,
  message,
  Table,
  Spin,
  Pagination,
  Space
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";
import { exportToExcel, exportToCSV, exportToPDF } from '../ExportUtils/exportUtils'

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
const LoadNetworkWiseUrl =
  "/api/server5/MDMS-0.0.1/WS/Violation/getLoadViolationNetworkwiseReport";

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

const LoadNetworkWise = () => {
  const [date, setDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);

  // 🔹 Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalEntries, setTotalEntries] = useState(0);

  const { officeid, substation, feeder, dtr, consumerNetwork, meterNumber, viewType } =
    useSelector((state) => state.network);

  // 🔹 Hierarchy params
  const getHierarchyParams = () => {
    if (meterNumber && viewType === "network")
      return { HirerachyType: "Network", Network: meterNumber };
    if (consumerNetwork && viewType === "network")
      return { HirerachyType: "Network", Network: consumerNetwork };
    if (dtr && viewType === "network")
      return { HirerachyType: "Network", Network: dtr };
    if (feeder && viewType === "network")
      return { HirerachyType: "Network", Network: feeder };
    if (substation && viewType === "network")
      return { HirerachyType: "Network", Network: substation };
    if (viewType === "network")
      return { HirerachyType: "Network", Network: "ALL" };
    return { HirerachyType: "Office", Network: "100" };
  };

  // 🔹 Fetch report
  const fetchReportData = async (page = 1, size = 10) => {
    if (!date) {
      message.warning("Please select a date");
      return;
    }

    try {
      setLoading(true);
      const token = await fetchToken();

      // Always send in YYYYMMDD format (first of month)
      const formattedDate = dayjs(date).startOf("month").format("YYYYMMDD");
      const hierarchy = getHierarchyParams();
      const start = (page - 1) * size;

      const url = `${LoadNetworkWiseUrl}?FromDate=${formattedDate}&HirerachyType=${
        hierarchy.HirerachyType
      }&Network=${hierarchy.Network}&OfficeId=${officeid || "100-0"}&draw=2&length=${size}&start=${start}`;

      const res = await fetch(url, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data.status && Array.isArray(data.data)) {
        setTableData(data.data);
        setTotalEntries(data.recordsTotal || data.totalCount || data.data.length);
        setCurrentPage(page);
        setPageSize(size);
      } else {
        setTableData([]);
        setTotalEntries(0);
        message.error("No data found");
      }
    } catch (err) {
      console.error(err);
      message.error("Error while fetching report");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    fetchReportData(1, pageSize);
  };

  // 🔹 Fetch all records (for export only)
const fetchAllDataForExport = async () => {
  if (!date) {
    message.warning("Please select a date before exporting");
    return [];
  }

  try {
    const token = await fetchToken();
    const formattedDate = dayjs(date).startOf("month").format("YYYYMMDD");
    const hierarchy = getHierarchyParams();

    const url = `${LoadNetworkWiseUrl}?FromDate=${formattedDate}&HirerachyType=${
      hierarchy.HirerachyType
    }&Network=${hierarchy.Network}&OfficeId=${officeid || "100-0"}&draw=2&length=${
      totalEntries
    }&start=0`;

    const res = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (data.status && Array.isArray(data.data)) {
      return data.data;
    } else {
      message.error("No data found for export");
      return [];
    }
  } catch (err) {
    console.error(err);
    message.error("Error while fetching export data");
    return [];
  }
};



 const renderValue = (value) => (value !== null && value !== undefined && value !== "" ? value : "-");
  // 🔹 Table columns (as per updated API response)
  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo",render: renderValue  },
    { title: "Office", dataIndex: "Office", key: "Office",render: renderValue },
    { title: "Substation", dataIndex: "Substation", key: "Substation" ,render: renderValue},
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder",render: renderValue },
    { title: "DTR", dataIndex: "DTR", key: "DTR",render: renderValue },
    { title: "Consumer Name", dataIndex: "Consumer Name", key: "Consumer Name",render: renderValue },
    { title: "Consumer Number", dataIndex: "Consumer Number", key: "Consumer Number",render: renderValue },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" ,render: renderValue},
    { title: "Address", dataIndex: "Address", key: "Address",render: renderValue },
    { title: "Meter Type", dataIndex: "METERTYPE", key: "METERTYPE",render: renderValue },
    { title: "Category", dataIndex: "Category", key: "Category",render: renderValue },
    { title: "Tariff", dataIndex: "Tariff", key: "Tariff",render: renderValue },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load",render: renderValue },
    { title: "Status", dataIndex: "Status", key: "Status",render: renderValue },
    { title: "Previous Reading", dataIndex: "Previous Reading", key: "Previous Reading",render: renderValue },
    { title: "Present Reading", dataIndex: "Present Reading", key: "Present Reading",render: renderValue },
    { title: "Precent Consumption", dataIndex: "Precent Consumption", key: "Precent Consumption",render: renderValue },
    { title: "Load Percent", dataIndex: "Load Percent", key: "Load Percent",render: renderValue },
    { title: "Load Limit", dataIndex: "Load Limit", key: "Load Limit",render: renderValue },
  ];

  // 🔹 Custom footer with pagination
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
          current={currentPage}
          pageSize={pageSize}
          total={totalEntries}
          showSizeChanger
          pageSizeOptions={["10", "20", "50", "100"]}
          onChange={(page, size) => fetchReportData(page, size)}
          onShowSizeChange={(page, size) => fetchReportData(page, size)}
        />
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: "16px" }}>
      {/* 🔹 Network Hierarchy */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <NetworkHeirarchy />
        </Col>
      </Row>

      {/* 🔹 Filters */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <FloatingFormItem label="Date" required value={date}>
            <DatePicker
              picker="month"
              value={date}
              onChange={(value) =>
                setDate(value ? dayjs(value).startOf("month") : null)
              }
              placeholder=""
              format="MMM-YYYY"
              style={{ width: "100%" }}
            />
          </FloatingFormItem>
        </Col>

        <Col span={8} style={{ display: "flex", justifyContent: "center" }}>
          <Button
            type="primary"
            onClick={handleSubmit}
            loading={loading}
            className="mdms-export-buttons"
          >
            Submit
          </Button>
        </Col>
      </Row>

        <Row style={{ marginBottom: 12 }}>
            <Col span={24}>
                <Space>
                <Button className="mdms-export-buttons"
                    onClick={async () => {
                    const allData = await fetchAllDataForExport();
                    if (allData.length) exportToExcel(allData, "LoadViolationReport.xlsx");
                    }}
                >
                    Export Excel
                </Button>

                <Button className="mdms-export-buttons"
                    onClick={async () => {
                    const allData = await fetchAllDataForExport();
                    if (allData.length) exportToCSV(allData, "LoadViolationReport.csv");
                    }}
                >
                    Export CSV
                </Button>

                <Button className="mdms-export-buttons"
                    onClick={async () => {
                    const allData = await fetchAllDataForExport();
                    if (allData.length) exportToPDF(allData, "LoadViolationReport.pdf");
                    }}
                >
                    Export PDF
                </Button>
                </Space>
            </Col>
        </Row>



      {/* 🔹 Table */}
      <Spin spinning={loading}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ overflowX: "auto" }}>
            <Table
              columns={columns}
              dataSource={tableData}
              className="custom-pagination-table"
              rowKey="SNo"
              bordered
              pagination={false}
              scroll={{ x: "max-content" }}
            />
          </div>

          <div style={{ border: "1px solid #e4d1d1ff", padding: "7px" }}>
            {renderFooter()}
          </div>
        </div>
      </Spin>
    </div>
  );
};

export default LoadNetworkWise;
