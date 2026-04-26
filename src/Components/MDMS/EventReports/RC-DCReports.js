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
  Space,
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";
import { exportToExcel, exportToCSV, exportToPDF } from "../ExportUtils/exportUtils";

const { Option } = Select;

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
const reportUrl = `/api/server5/MDMS-0.0.1/WS/Events/getRcDcAlarmReport`;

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

const RCDCReports = () => {
  const [alarmType, setAlarmType] = useState(null);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { officeid, substation, feeder, dtr, consumerNetwork, meterNumber, viewType } =
    useSelector((state) => state.network);

  const getHierarchyParams = () => {
    if (meterNumber && viewType === "network") return { HirerachyType: "Network", Network: meterNumber };
    if (consumerNetwork && viewType === "network") return { HirerachyType: "Network", Network: consumerNetwork };
    if (dtr && viewType === "network") return { HirerachyType: "Network", Network: dtr };
    if (feeder && viewType === "network") return { HirerachyType: "Network", Network: feeder };
    if (substation && viewType === "network") return { HirerachyType: "Network", Network: substation };
    if (viewType === "network") return { HirerachyType: "Network", Network: "ALL" };
    return { HirerachyType: "Office", Network: "ALL" };
  };

  const columns = [
    { title: "S.No", dataIndex: "SNo", key: "SNo" },
    { title: "Office", dataIndex: "Office", key: "Office" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Alarm Name", dataIndex: "AlarmName", key: "AlarmName" },
    { title: "Occurance Time", dataIndex: "OccuranceTime", key: "OccuranceTime" },
    { title: "Screen Name", dataIndex: "ScreenName", key: "ScreenName" },
    { title: "User Id", dataIndex: "UserId", key: "UserId" },
    { title: "Reason", dataIndex: "Reason", key: "Reason" },
    { title: "Comments", dataIndex: "Comments", key: "Comments" },
  ];

  // Fetch paginated table data
  const handleSubmit = async (page = currentPage, size = pageSize) => {
    setLoading(true);
    try {
      const token = await fetchToken();
      const hierarchy = getHierarchyParams();

      let alarmReportValue = "";
      if (alarmType?.toLowerCase() === "reconnection") alarmReportValue = "Load Connect Disconnect Restored";
      else if (alarmType?.toLowerCase() === "disconnection") alarmReportValue = "Load Connect Disconnect Occured";

      const start = (page - 1) * size;

      const params = new URLSearchParams({
        AlarmReport: alarmReportValue,
        ConsumerFilter: meterNumber || "",
        FromDate: fromDate ? dayjs(fromDate).format("YYYY-MM-DD 00:00:00") : "2023-01-01 00:00:00",
        ToDate: toDate ? dayjs(toDate).format("YYYY-MM-DD 23:59:59") : "2023-01-01 23:59:59",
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

      if (data?.data) {
        const formatted = data.data.map((item) => ({
          SNo: item["SNo"],
          Office: item["Office"],
          MeterNumber: item["MeterNumber"],
          AlarmName: item["Alarm Name"],
          OccuranceTime: item["Occurance Time"],
          ScreenName: item["Screen Name"],
          UserId: item["User Id"],
          Reason: item["Reason for RC DC"],
          Comments: item["Comments"],
        }));
        setTableData(formatted);
        setTotalEntries(data.recordsTotal || formatted.length);
      } else {
        setTableData([]);
        setTotalEntries(0);
      }
    } catch (error) {
      console.error("Error fetching report:", error);
      message.error("Failed to fetch report");
    } finally {
      setLoading(false);
    }
  };

  // Fetch all data for export
  const fetchAllDataForExport = async () => {
    try {
      const token = await fetchToken();
      const hierarchy = getHierarchyParams();

      const alarmReportValue = alarmType?.toLowerCase() === "reconnection"
        ? "Load Connect Disconnect Restored"
        : "Load Connect Disconnect Occured";

      const params = new URLSearchParams({
        AlarmReport: alarmReportValue,
        ConsumerFilter: meterNumber || "",
        FromDate: fromDate ? dayjs(fromDate).format("YYYY-MM-DD 00:00:00") : "2023-01-01 00:00:00",
        ToDate: toDate ? dayjs(toDate).format("YYYY-MM-DD 23:59:59") : "2023-01-01 23:59:59",
        HirerachyType: hierarchy.HirerachyType,
        Network: hierarchy.Network,
        OfficeId: officeid || "100-0",
        draw: "1",
        start: "0",
        length: totalEntries.toString() || "10000", // fetch all
      });

      const res = await fetch(`${reportUrl}?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data?.data) {
        return data.data.map((item) => ({
          SNo: item["SNo"],
          Office: item["Office"],
          MeterNumber: item["MeterNumber"],
          AlarmName: item["Alarm Name"],
          OccuranceTime: item["Occurance Time"],
          ScreenName: item["Screen Name"],
          UserId: item["User Id"],
          Reason: item["Reason for RC DC"],
          Comments: item["Comments"],
        }));
      }
      return [];
    } catch (error) {
      message.error("Failed to fetch all data for export");
      return [];
    }
  };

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
          onChange={(page, size) => {
            setCurrentPage(page);
            setPageSize(size);
            handleSubmit(page, size);
          }}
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

      {/* Filters */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <FloatingFormItem label="Alarm Type" required value={alarmType}>
            <Select value={alarmType} onChange={setAlarmType} style={{ width: "100%" }}>
              <Option value="Reconnection">ReConnection</Option>
              <Option value="Disconnection">DisConnection</Option>
            </Select>
          </FloatingFormItem>
        </Col>
        <Col span={6}>
          <FloatingFormItem label="From Date" required value={fromDate}>
            <DatePicker value={fromDate} onChange={setFromDate} format="DD-MMM-YYYY" style={{ width: "100%" }} />
          </FloatingFormItem>
        </Col>
        <Col span={6}>
          <FloatingFormItem label="To Date" required value={toDate}>
            <DatePicker value={toDate} onChange={setToDate} format="DD-MMM-YYYY" style={{ width: "100%" }} />
          </FloatingFormItem>
        </Col>
        <Col span={6} style={{ display: "flex", alignItems: "center" }}>
          <Button type="primary" onClick={() => handleSubmit(1, pageSize)} loading={loading}>
            Submit
          </Button>
        </Col>
      </Row>

      {/* Export Buttons */}
      <Row style={{ marginBottom: 12 }}>
        <Col span={24}>
          <Space>
            <Button
              className="mdms-export-buttons"
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length) exportToExcel(allData, "RCDC_Report.xlsx");
              }}
            >
              Export Excel
            </Button>

            <Button
              className="mdms-export-buttons"
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length) exportToCSV(allData, "RCDC_Report.csv");
              }}
            >
              Export CSV
            </Button>

            <Button
              className="mdms-export-buttons"
              onClick={async () => {
                const allData = await fetchAllDataForExport();
                if (allData.length) exportToPDF(allData, "RCDC_Report.pdf");
              }}
            >
              Export PDF
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={tableData}
        rowKey="SNo"
        loading={loading}
        bordered
        pagination={false}
        footer={renderFooter}
      />
    </div>
  );
};

export default RCDCReports;
