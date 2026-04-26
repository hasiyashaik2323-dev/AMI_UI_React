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
  Space,
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";
import {
  exportToExcel,
  exportToCSV,
  exportToPDF,
} from "../ExportUtils/exportUtils";

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
const LoadNetworkWiseUrl =
  "/api/server5/MDMS-0.0.1/WS/getMultipleResetReport";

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

const MultipleResetReport = () => {
  const [date, setDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);

  // 🔹 Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalEntries, setTotalEntries] = useState(0);

  const {
    officeid,
    substation,
    feeder,
    dtr,
    consumerNetwork,
    meterNumber,
    viewType,
  } = useSelector((state) => state.network);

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

  // 🔹 Fetch report for table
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
        setTotalEntries(
          data.recordsTotal || data.totalCount || data.data.length
        );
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

  // 🔹 Submit handler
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
      }&Network=${hierarchy.Network}&OfficeId=${officeid || "100-0"}&draw=2&length=${totalEntries}&start=0`;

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

  // 🔹 Table Columns
  const columns = [
    { title: "S.No", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "SS Name", dataIndex: "SSName", key: "SSName" },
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

      {/* 🔹 Export Buttons */}
      <Row style={{ marginBottom: 12 }}>
        <Col span={24}>
          <Space>
            <Button
              className="mdms-export-buttons"
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length)
                  exportToExcel(allData, "MultipleResetReport.xlsx");
              }}
            >
              Export Excel
            </Button>

            <Button
              className="mdms-export-buttons"
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length)
                  exportToCSV(allData, "MultipleResetReport.csv");
              }}
            >
              Export CSV
            </Button>

            <Button
              className="mdms-export-buttons"
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length)
                  exportToPDF(allData, "MultipleResetReport.pdf");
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

export default MultipleResetReport;
