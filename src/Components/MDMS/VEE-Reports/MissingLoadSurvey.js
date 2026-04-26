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
  Modal
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";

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

const MissingLoadSurvey = () => {
  const defaultFrom = dayjs().subtract(1, "month").startOf("month");
  const defaultTo = dayjs().subtract(1, "month").endOf("month");

  const [fromDate, setFromDate] = useState(defaultFrom);
  const [toDate, setToDate] = useState(defaultTo);
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalEntries, setTotalEntries] = useState(0);

  const { officeid } = useSelector((state) => state.network);

  const showErrorModal = (content) => {
    Modal.warning({
      title: "Invalid Date Range",
      content,
    });
  };

  const handleFromDateChange = (value) => {
    if (!value || !toDate) {
      setFromDate(value);
      return;
    }

    if (value.isAfter(toDate)) {
      showErrorModal("From Date cannot be later than To Date");
      return;
    }

    if (toDate.diff(value, "day") > 30) {
      showErrorModal("Date range should not exceed 30 days");
      return;
    }

    setFromDate(value);
  };

  const handleToDateChange = (value) => {
    if (!value || !fromDate) {
      setToDate(value);
      return;
    }

    if (fromDate.isAfter(value)) {
      showErrorModal("To Date cannot be earlier than From Date");
      return;
    }

    if (value.diff(fromDate, "day") > 30) {
      showErrorModal("Date range should not exceed 30 days");
      return;
    }

    setToDate(value);
  };

  const fetchReportData = async (page = 1, size = 10) => {
    if (!fromDate || !toDate) {
      message.warning("Please select From Date and To Date");
      return;
    }

    try {
      setLoading(true);
      const token = await fetchToken();

      const formattedFrom = fromDate.format("YYYYMMDD");
      const formattedTo = toDate.format("YYYYMMDD");

      const url = `${powerFailureUrl}?ConsumerFilter=&FromDate=${formattedFrom}&HirerachyType=Office&Network=ALL&OfficeId=${officeid || "100-0"}&ToDate=${formattedTo}&draw=2&elementType=C&length=${size}&start=${(page - 1) * size}`;

      const res = await fetch(url, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data.status && Array.isArray(data.data)) {
        setTableData(data.data);
        setTotalEntries(data.recordsTotal || 0);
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
        record["Restored Date & Time"] ? "Load Restored" : "Load Occurred",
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
          onChange={(page, size) => fetchReportData(page, size)}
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
          <FloatingFormItem label="From Date" required value={fromDate}>
            <DatePicker
              value={fromDate}
              onChange={handleFromDateChange}
              format="DD-MMM-YYYY"
              style={{ width: "100%" }}
            />
          </FloatingFormItem>
        </Col>
        <Col span={8}>
          <FloatingFormItem label="To Date" required value={toDate}>
            <DatePicker
              value={toDate}
              onChange={handleToDateChange}
              format="DD-MMM-YYYY"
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
          <div style={{ border: "1px solid #e4d1d1ff", padding: "7px" }}>
            {renderFooter()}
          </div>
        </div>
      </Spin>
    </div>
  );
};

export default MissingLoadSurvey;