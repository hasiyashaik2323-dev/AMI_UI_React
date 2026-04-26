import React, { useState } from "react";
import {
  Row,
  Col,
  Select,
  DatePicker,
  Button,
  Table,
  message,
  Pagination,
  Spin,
  Space
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";
import { exportToExcel,
         exportToCSV,
         exportToPDF, 
        } from "../ExportUtils/exportUtils";
const { Option } = Select;

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
const reportUrl =
  "/api/server5/MDMS-0.0.1/WS/Violation/getConsumerViolationReport";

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

const ConsumerViolation = () => {
  const [timeZone, setTimeZone] = useState("ALL"); // ✅ renamed state
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [totalEntries, setTotalEntries] = useState(0);
  

  // pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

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
    return { HirerachyType: "Office", Network: "ALL" };
  };

  // 🔹 Fetch API
  const handleSubmit = async (page = currentPage, size = pageSize) => {
    setLoading(true);
    try {
      const token = await fetchToken();
      const hierarchy = getHierarchyParams();
      const start = (page - 1) * size;

      const params = new URLSearchParams({
        Period: timeZone || "ALL", // ✅ changed from Period → TimeZone
        ConsumerFilter: meterNumber || "",
        FromDate: fromDate
          ? dayjs(fromDate).format("YYYYMMDD")
          : "20230101",
        ToDate: toDate
          ? dayjs(toDate).format("YYYYMMDD")
          : "20250101",
        HirerachyType: hierarchy.HirerachyType,
        Network: hierarchy.Network,
        OfficeId: officeid || "100-0",
        draw: "2",
        length: size.toString(),
        start: start.toString(),
      });

      const res = await fetch(`${reportUrl}?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      console.log("API Response:", data);

      if (data?.status && Array.isArray(data.data)) {
        setTableData(data.data);
        setTotalEntries(data.recordsTotal || data.data.length);
        setCurrentPage(page);
        setPageSize(size);
      } else {
        setTableData([]);
        setTotalEntries(0);
        message.error("No data found");
      }
    } catch (error) {
      console.error("Error fetching report:", error);
      message.error("Failed to fetch report");
    } finally {
      setLoading(false);
    }
  };

    const fetchAllDataForExport = async () => {
      if (!fromDate || !toDate) {
        message.warning("Please select a date before exporting");
        return [];
      }
  
      try {
        const token = await fetchToken();
        const hierarchy = getHierarchyParams();
  
        const params = new URLSearchParams({
        Period: timeZone || "ALL",
        ConsumerFilter: meterNumber || "",
        FromDate: fromDate ? dayjs(fromDate).format("YYYYMMDD") : "20230101",
        ToDate: toDate ? dayjs(toDate).format("YYYYMMDD") : "20250101",
        HirerachyType: hierarchy.HirerachyType,
        Network: hierarchy.Network,
        OfficeId: officeid || "100-0",
        draw: "2",
        start: "0",             // ✅ start from 0
        length: totalEntries.toString() || "100000", // ✅ fetch ALL rows
      });

      const url = `${reportUrl}?${params.toString()}`; // ✅ final URL
  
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
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "Office", dataIndex: "Office", key: "Office" },
    { title: "Substation", dataIndex: "Substation", key: "Substation" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
    { title: "DTR", dataIndex: "DTR", key: "DTR" },
    { title: "Consumer Name", dataIndex: "Consumer Name", key: "Consumer Name" },
    { title: "Consumer Number", dataIndex: "Consumer Number", key: "Consumer Number" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Address", dataIndex: "Address", key: "Address" },
    { title: "Meter Type", dataIndex: "METERTYPE", key: "METERTYPE" },
    { title: "Category", dataIndex: "CategoryName", key: "CategoryName" },
    { title: "Tariff", dataIndex: "Tariff", key: "Tariff" },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load" },
    {
      title: "Count",
      dataIndex: "Count",
      key: "Count",
      render: (text) => (
        <span dangerouslySetInnerHTML={{ __html: text }} />
      ),
    },
    { title: "Date", dataIndex: "Date", key: "Date" },
    { title: "Violated Time", dataIndex: "Violated Time", key: "Violated Time" },
    { title: "Demand", dataIndex: "Demand", key: "Demand" },
    { title: "Time Zone", dataIndex: "Time Zone", key: "Time Zone" },
  ];

  // 🔹 Custom Footer with Pagination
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
          onChange={(page, size) => handleSubmit(page, size)}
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
        <Col span={6}>
          <FloatingFormItem label="Time Zone" required value={timeZone}>
            <Select
              value={timeZone}
              onChange={(value) => setTimeZone(value)}
              style={{ width: "100%" }}
            >
              <Option value="ALL">ALL</Option>
              <Option value="NORMAL">NORMAL</Option>
              <Option value="OFF-PEAK">OFF-PEAK</Option>
              <Option value="PEAK">PEAK</Option>
            </Select>
          </FloatingFormItem>
        </Col>
        <Col span={6}>
          <FloatingFormItem label="From Date" required value={fromDate}>
            <DatePicker
              value={fromDate}
              onChange={(value) => setFromDate(value)}
              format="DD-MMM-YYYY"
              style={{ width: "100%" }}
            />
          </FloatingFormItem>
        </Col>
        <Col span={6}>
          <FloatingFormItem label="To Date" required value={toDate}>
            <DatePicker
              value={toDate}
              onChange={(value) => setToDate(value)}
              format="DD-MMM-YYYY"
              style={{ width: "100%" }}
            />
          </FloatingFormItem>
        </Col>
        <Col span={6}>
          <Button
            type="primary"
            onClick={() => handleSubmit(1, pageSize)}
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
            <Button
              className="mdms-export-buttons"
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length)
                  exportToExcel(allData, "ConsumerViolationReport.xlsx");
              }}
            >
              Export Excel
            </Button>

            <Button
              className="mdms-export-buttons"
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length)
                  exportToCSV(allData, "ConsumerViolationReport.csv");
              }}
            >
              Export CSV
            </Button>

            <Button
              className="mdms-export-buttons"
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length)
                  exportToPDF(allData, "ConsumerViolationReport.pdf");
              }}
            >
              Export PDF
            </Button>
          </Space>
        </Col>
      </Row>

      {/* 🔹 Table with custom footer */}
      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={tableData}
          rowKey="SNo"
          bordered
          pagination={false}
          className="custom-pagination-table"
          scroll={{ x: "max-content" }}
          footer={renderFooter}
        />
      </Spin>
    </div>
  );
};

export default ConsumerViolation;