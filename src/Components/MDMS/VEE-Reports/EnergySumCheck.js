import { useState } from "react";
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
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";


const powerFailureUrl =
  "/api/server5/MDMS-0.0.1/WS/Events/getPowerFailureDetailsReport";

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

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

const EnergySumCheck = () => {
  // 🔹 Date states
  const [dateMode, setDateMode] = useState("Daily"); // Daily | Monthly
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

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
  const fetchReportData = async (page = 1, size = 10) => {
    if (dateMode === "Daily") {
      if (!fromDate || !toDate) {
        message.warning("Please select From Date and To Date");
        return;
      }
      if (fromDate.isAfter(toDate)) {
        message.error("From Date cannot be later than To Date");
        return;
      }
    } else if (dateMode === "Monthly" && !fromDate) {
      message.warning("Please select Month");
      return;
    }

    try {
      setLoading(true);
      const token = await fetchToken();

      const formattedFrom =
        dateMode === "Monthly"
          ? dayjs(fromDate).format("YYYYMM")
          : dayjs(fromDate).format("YYYYMMDD");

      const formattedTo =
        dateMode === "Daily"
          ? dayjs(toDate).format("YYYYMMDD")
          : dayjs(fromDate).endOf("month").format("YYYYMMDD");

      const hierarchy = getHierarchyParams();
      const start = (page - 1) * size;

      const url = `${powerFailureUrl}?ConsumerFilter=&FromDate=${formattedFrom}&HirerachyType=${hierarchy.HirerachyType}&Network=${hierarchy.Network}&OfficeId=${officeid || "100-0"}&ToDate=${formattedTo}&draw=2&elementType=C&length=${size}&start=${start}`;

      const res = await fetch(url, {
        method: "GET",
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

  const handleSubmit = () => {
    fetchReportData(1, pageSize);
  };

  // 🔹 Table columns
  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "Office", dataIndex: "Office", key: "Office" },
    { title: "Substation", dataIndex: "Substation", key: "Substation" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
    { title: "DTR", dataIndex: "DTR", key: "DTR" },
    { title: "Consumer Name", dataIndex: "Consumer Name", key: "Consumer Name" },
    { title: "Consumer Number", dataIndex: "Consumer Number", key: "Consumer Number" },
    { title: "MeterNumber", dataIndex: "MeterNumber", key: "MeterNumber" },
    {
      title: "Occurred Date & Time",
      dataIndex: "Occurred Date & Time",
      key: "Occurred Date & Time",
    },
    {
      title: "Restored Date & Time",
      dataIndex: "Restored Date & Time",
      key: "Restored Date & Time",
    },
    {
      title: "Alarm Type",
      key: "alarmType",
      render: (record) =>
        record["Restored Date & Time"]
          ? "Load Connect Disconnect Restored"
          : "Load Connect Disconnect Occurred",
    },
  ];

  // 🔹 Footer with pagination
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
      {/* 🔹 Network Hierarchy */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <NetworkHeirarchy />
        </Col>
      </Row>

      {/* 🔹 Mode Selection */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={24} style={{ display: "flex", justifyContent: "center" }}>
            <Radio.Group
              value={dateMode}
              onChange={(e) => {
                setDateMode(e.target.value);
                setFromDate(null);
                setToDate(null);
              }}
            >
              <Radio value="Daily">Daily</Radio>
              <Radio value="Monthly">Monthly</Radio>
            </Radio.Group>
          </Col>
      </Row>

      {/* 🔹 Date Pickers */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        {dateMode === "Daily" && (
          <>
            <Col span={8}>
              <FloatingFormItem
                label="From Date"
                required
                value={fromDate}
              >
                <DatePicker
                  value={fromDate}
                  onChange={(value) => setFromDate(value)}
                  format="DD-MMM-YYYY"
                  style={{ width: "100%" }}
                />
              </FloatingFormItem>
            </Col>
            <Col span={8}>
              <FloatingFormItem
                label="To Date" 
                required
                value={toDate}
              >
                <DatePicker
                  value={toDate}
                  onChange={(value) => setToDate(value)}
                  format="DD-MMM-YYYY"
                  style={{ width: "100%" }}
                />
              </FloatingFormItem>
            </Col>
          </>
        )}

        {dateMode === "Monthly" && (
          <Col span={8}>
            <FloatingFormItem
              label="Month"
              required
              value={fromDate}
            >
              <DatePicker
                picker="month"
                value={fromDate}
                onChange={(value) => setFromDate(value)}
                format="MMM-YYYY"
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          </Col>
        )}

        {/* Submit Button */}
        <Col span={8} style={{ display: "flex", justifyContent: "center" }}>
          <Button
            onClick={handleSubmit}
            loading={loading}
            className="mdms-export-buttons"
          >
            Submit
          </Button>
        </Col>
      </Row>

      {/* 🔹 Data Table with Pagination */}
      <Spin spinning={loading}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ overflowX: "auto" }}>
            <Table
              columns={columns}
              dataSource={tableData}
              rowKey="SNo"
              className="custom-pagination-table"
              bordered
              pagination={false}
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

export default EnergySumCheck;