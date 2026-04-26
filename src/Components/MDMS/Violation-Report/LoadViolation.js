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
  Input,
  Space,
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";
import { exportToExcel, exportToCSV, exportToPDF } from "../ExportUtils/exportUtils";

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
const loadViolationUrl =
  "/api/server5/MDMS-0.0.1/WS/Violation/getLoadViolationReport";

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

const LoadViolation = () => {
  const [threshold, setThreshold] = useState("");
  const [date, setDate] = useState(null);

  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalEntries, setTotalEntries] = useState(0);

  const { officeid, substation, feeder, dtr, consumerNetwork, meterNumber, viewType } =
    useSelector((state) => state.network);

  const getHierarchyParams = () => {
    if (meterNumber && viewType === "network") return { HirerachyType: "Network", Network: meterNumber };
    if (consumerNetwork && viewType === "network") return { HirerachyType: "Network", Network: consumerNetwork };
    if (dtr && viewType === "network") return { HirerachyType: "Network", Network: dtr };
    if (feeder && viewType === "network") return { HirerachyType: "Network", Network: feeder };
    if (substation && viewType === "network") return { HirerachyType: "Network", Network: substation };
    if (viewType === "network") return { HirerachyType: "Network", Network: "ALL" };
    return { HirerachyType: "Office", Network: "100" };
  };

  const fetchReportData = async (page = 1, size = 10) => {
    if (!threshold || !date) {
      message.warning("Please enter threshold and date");
      return [];
    }

    try {
      setLoading(true);
      const token = await fetchToken();

      const formattedDate = dayjs(date).format("YYYYMMDD");
      const hierarchy = getHierarchyParams();
      const start = (page - 1) * size;

      const url = `${loadViolationUrl}?FromDate=${formattedDate}&HirerachyType=${hierarchy.HirerachyType}&Network=${hierarchy.Network}&OfficeId=${officeid || "100-0"}&Threshold=${threshold}&draw=2&length=${size}&start=${start}`;

      const res = await fetch(url, { method: "GET", headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();

      if (data.status && Array.isArray(data.data)) {
        setTableData(data.data);
        setTotalEntries(data.recordsTotal || data.totalCount || data.data.length);
        setCurrentPage(page);
        setPageSize(size);
        return data.data;
      } else {
        setTableData([]);
        setTotalEntries(0);
        message.error("Failed to fetch data");
        return [];
      }
    } catch (err) {
      console.error(err);
      message.error("Error while fetching report");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    fetchReportData(1, pageSize);
  };

  // Fetch all data for export
  const fetchAllDataForExport = async () => {
    return await fetchReportData(1, 10000); // large length to get all rows
  };

  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "Office", dataIndex: "Office", key: "Office" },
    { title: "Substation", dataIndex: "Substation", key: "Substation" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
    { title: "DTR", dataIndex: "DTR", key: "DTR" },
    { title: "Bill Group", dataIndex: "Bill Group", key: "Bill Group" },
    { title: "Consumer Number", dataIndex: "Consumer Number", key: "Consumer Number" },
    { title: "Consumer Name", dataIndex: "Consumer Name", key: "Consumer Name" },
    { title: "Meter Make", dataIndex: "Meter Make", key: "Meter Make" },
    { title: "Meter Type", dataIndex: "METERTYPE", key: "METERTYPE" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Sanctioned Load", dataIndex: "Sanctioned Load", key: "Sanctioned Load" },
    { title: "Threshold Value", dataIndex: "Threshold Value", key: "Threshold Value" },
    { title: "Threshold Demand Imp", dataIndex: "Threshold Demand Imp", key: "Threshold Demand Imp" },
    { title: "Active Demand Imp", dataIndex: "Active Demand Imp", key: "Active Demand Imp" },
    { title: "Violation Percentage", dataIndex: "Violation Percentage", key: "Violation Percentage" },
    { title: "Active Demand Imp Date", dataIndex: "Active Demand Imp Date", key: "Active Demand Imp Date" },
  ];

  const renderFooter = () => {
    const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalEntries);
    return (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0px" }}>
        <div>{`Showing entries ${start} to ${end} of ${totalEntries}`}</div>
        <Pagination
          simple
          current={currentPage}
          pageSize={pageSize}
          total={totalEntries}
          onChange={(page) => fetchReportData(page, pageSize)}
        />
      </div>
    );
  };

  return (
    <div style={{ padding: "16px" }}>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <NetworkHeirarchy />
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <FloatingFormItem label="Threshold" required value={threshold}>
            <Input value={threshold} onChange={(e) => setThreshold(e.target.value)} />
          </FloatingFormItem>
        </Col>

        <Col span={8}>
          <FloatingFormItem label="Date" required value={date}>
            <DatePicker
              picker="date"
              value={date}
              onChange={(value) => setDate(value ? value.startOf("month") : null)}
              format="MMM-YYYY"
              style={{ width: "100%" }}
            />
          </FloatingFormItem>
        </Col>

        <Col span={8} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Button type="primary" className="mdms-export-buttons" onClick={handleSubmit} loading={loading}>Submit</Button>
        </Col>
      </Row>

      <Row gutter={16} style={{marginBottom:10}}>
        <Col>
          <Space>
            <Button onClick={async () => {
              const allData = await fetchAllDataForExport();
              if (allData.length) exportToExcel(allData, "LoadViolation.xlsx");
            }} className="mdms-export-buttons">Export Excel</Button>

            <Button onClick={async () => {
              const allData = await fetchAllDataForExport();
              if (allData.length) exportToCSV(allData, "LoadViolation.csv");
            }} className="mdms-export-buttons">Export CSV</Button>

            <Button onClick={async () => {
              const allData = await fetchAllDataForExport();
              if (allData.length) exportToPDF(allData, "LoadViolation.pdf");
            }} className="mdms-export-buttons">Export PDF</Button>
          </Space>
        </Col>
      </Row>

      <Spin spinning={loading}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ overflowX: "auto" }}>
            <Table
              columns={columns}
              dataSource={tableData}
              rowKey="SNo"
              bordered
              className="custom-pagination-table"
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

export default LoadViolation;
