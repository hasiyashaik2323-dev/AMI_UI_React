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
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";

const { Option } = Select;

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
const reportUrl =
  "/api/server5/MDMS-0.0.1/WS/getRevenueProtectionValidationReport";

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

const HighandLowConsumption = () => {
  const [consumptionType, setConsumptionType] = useState("ALL"); // ✅ renamed state
  const [fromDate, setFromDate] = useState(null);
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
        Type: consumptionType || "ALL", // ✅ changed from Period → consumptionType
        ConsumerFilter: meterNumber || "",
        FromDate: fromDate
          ? dayjs(fromDate).format("YYYYMMDD")
          : "20230101",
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
    { title: "Meter Category", dataIndex: "Meter Category", key: "Meter Category" },
    { title: "Tariff", dataIndex: "Tariff", key: "Tariff" },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load" },
    { title: "PreviousMonthConsumption", dataIndex: "PreviousMonthConsumption", key: "PreviousMonthConsumption" },
    { title: "PreviousMonthName", dataIndex: "PreviousMonthName", key: "PreviousMonthName" },
    { title: "PreviousYearSameMonthConsumption", dataIndex: "PreviousYearSameMonthConsumption", key: "PreviousYearSameMonthConsumption" },
    { title: "PreviousYearSameMonthName", dataIndex: "PreviousYearSameMonthName", key: "PreviousYearSameMonthName" },
    { title: "PresentMonthConsumption", dataIndex: "PresentMonthConsumption", key: "PresentMonthConsumption" },
    { title: "ThresholdPercentage", dataIndex: "ThresholdPercentage", key: "ThresholdPercentage" },
    { title: "Status", dataIndex: "Status", key: "Status" },
    { title: "Units", dataIndex: "Units", key: "Units" },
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
        <Col span={8}>
          <FloatingFormItem label="Type" required value={consumptionType}>
            <Select
              value={consumptionType}
              onChange={(value) => setConsumptionType(value)}
              style={{ width: "100%" }}
            >
              <Option value="ALL">ALL</Option>
              <Option value="HIGH">HIGH</Option>
              <Option value="LOW">LOW</Option>
            </Select>
          </FloatingFormItem>
        </Col>
        <Col span={8}>
          <FloatingFormItem label="From Date" required value={fromDate}>
            <DatePicker
              value={fromDate}
              onChange={(value) => setFromDate(value)}
              format="DD-MMM-YYYY"
              style={{ width: "100%" }}
            />
          </FloatingFormItem>
        </Col>
        <Col span={8}>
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

export default HighandLowConsumption;