import React, { useState } from "react";
import {
  Row,
  Col,
  DatePicker,
  Button,
  Radio,
  message,
  Table,
  Spin,
  Pagination,
  Select,
  Space,
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";
import { exportToExcel, exportToCSV, exportToPDF } from "../ExportUtils/exportUtils";

const { Option } = Select;

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
const powerFailureUrl =
  "/api/server5/MDMS-0.0.1/WS/Events/getPowerFailureDetailsReport";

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

const PowerFailureReport = () => {
  const [frequency, setFrequency] = useState("feeder");
  const [dateMode, setDateMode] = useState("dateSelection"); // dateSelection | dateRange
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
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
    if (viewType === "network") return { HirerachyType: "Network", Network: "ALL" };
    return { HirerachyType: "Office", Network: "ALL" };
  };

  const fetchReportData = async (page = 1, size = 10) => {
    if (!fromDate || (dateMode === "dateRange" && !toDate)) {
      message.warning("Please select date(s)");
      return;
    }

    try {
      setLoading(true);
      const token = await fetchToken();

      const formattedFrom = dayjs(fromDate).format("YYYYMMDD");
      const formattedTo =
        dateMode === "dateSelection" ? dayjs(fromDate).format("YYYYMMDD") : dayjs(toDate).format("YYYYMMDD");

      const hierarchy = getHierarchyParams();
      const start = (page - 1) * size;

      const url = `${powerFailureUrl}?ConsumerFilter=&FromDate=${formattedFrom}&HirerachyType=${hierarchy.HirerachyType}&Network=${hierarchy.Network}&OfficeId=${officeid || "100-0"}&ToDate=${formattedTo}&draw=2&elementType=C&length=${size}&start=${start}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data.status && Array.isArray(data.data)) {
        setTableData(data.data);
        setTotalEntries(data.recordsTotal || data.totalCount || 0);
        setCurrentPage(page);
        setPageSize(size);
      } else {
        setTableData([]);
        setTotalEntries(0);
        message.error("Failed to fetch data");
      }
    } catch (err) {
      console.error(err);
      message.error("Error while fetching report");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllDataForExport = async () => {
    if (!fromDate || (dateMode === "dateRange" && !toDate)) {
      message.warning("Please select date(s)");
      return [];
    }

    try {
      setLoading(true);
      const token = await fetchToken();
      const formattedFrom = dayjs(fromDate).format("YYYYMMDD");
      const formattedTo =
        dateMode === "dateSelection" ? dayjs(fromDate).format("YYYYMMDD") : dayjs(toDate).format("YYYYMMDD");
      const hierarchy = getHierarchyParams();

      const url = `${powerFailureUrl}?ConsumerFilter=&FromDate=${formattedFrom}&HirerachyType=${hierarchy.HirerachyType}&Network=${hierarchy.Network}&OfficeId=${officeid || "100-0"}&ToDate=${formattedTo}&draw=1&elementType=C&length=${totalEntries || "10000"}&start=0`;

      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();

      if (data.status && Array.isArray(data.data)) {
        return data.data;
      }
      return [];
    } catch (err) {
      message.error("Failed to fetch all data for export");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => fetchReportData(1, pageSize);

  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "Office", dataIndex: "Office", key: "Office" },
    { title: "Substation", dataIndex: "Substation", key: "Substation" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
    { title: "DTR", dataIndex: "DTR", key: "DTR" },
    { title: "Consumer Name", dataIndex: "Consumer Name", key: "Consumer Name" },
    { title: "Consumer Number", dataIndex: "Consumer Number", key: "Consumer Number" },
    { title: "MeterNumber", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Occurred Date & Time", dataIndex: "Occurred Date & Time", key: "Occurred Date & Time" },
    { title: "Restored Date & Time", dataIndex: "Restored Date & Time", key: "Restored Date & Time" },
    {
      title: "Alarm Type",
      key: "alarmType",
      render: (record) =>
        record["Restored Date & Time"] ? "Load Connect Disconnect Restored" : "Load Connect Disconnect Occurred",
    },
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
      {/* Network Hierarchy */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <NetworkHeirarchy />
        </Col>
      </Row>

      {/* Radio Groups */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12} style={{ display: "flex", justifyContent: "center" }}>
          <Radio.Group value={frequency} onChange={(e) => setFrequency(e.target.value)}>
            <Radio value="feeder">Feeder</Radio>
            <Radio value="dtr">DTR</Radio>
            <Radio value="consumer">Consumer</Radio>
          </Radio.Group>
        </Col>
        <Col span={12} style={{ display: "flex", justifyContent: "center" }}>
          <Radio.Group value={dateMode} onChange={(e) => setDateMode(e.target.value)}>
            <Radio value="dateSelection">Date Selection</Radio>
            <Radio value="dateRange">Date Range</Radio>
          </Radio.Group>
        </Col>
      </Row>

      {/* Date Pickers */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <FloatingFormItem label="From Date" required value={fromDate}>
            <DatePicker value={fromDate} onChange={setFromDate} format="DD-MMM-YYYY" style={{ width: "100%" }} />
          </FloatingFormItem>
        </Col>

        {dateMode === "dateRange" && (
          <Col span={8}>
            <FloatingFormItem label="To Date" required value={toDate}>
              <DatePicker value={toDate} onChange={setToDate} format="DD-MMM-YYYY" style={{ width: "100%" }} />
            </FloatingFormItem>
          </Col>
        )}

        <Col span={8} style={{ display: "flex", justifyContent: "center" }}>
          <Button type="primary" onClick={handleSubmit} loading={loading} className="mdms-export-buttons">
            Submit
          </Button>
        </Col>
      </Row>

      {/* Export Buttons */}
      <Row style={{ marginBottom: 12 }}>
        <Col span={24}>
          <Space>
            <Button
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length) exportToExcel(allData, "PowerFailureReport.xlsx");
              }}
              className="mdms-export-buttons"
            >
              Export Excel
            </Button>

            <Button
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length) exportToCSV(allData, "PowerFailureReport.csv");
              }}
              className="mdms-export-buttons"
            >
              Export CSV
            </Button>

            <Button
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length) exportToPDF(allData, "PowerFailureReport.pdf");
              }}
              className="mdms-export-buttons"
            >
              Export PDF
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Data Table */}
      <Spin spinning={loading}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ overflowX: "auto" }}>
            <Table
              columns={columns}
              dataSource={tableData}
              rowKey="SNo"
              bordered
              pagination={false}
            />
          </div>
          <div style={{ border: "1px solid #e4d1d1ff", padding: "7px" }}>{renderFooter()}</div>
        </div>
      </Spin>
    </div>
  );
};

export default PowerFailureReport;
