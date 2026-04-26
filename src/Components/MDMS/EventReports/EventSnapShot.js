import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Select,
  Radio,
  DatePicker,
  Button,
  Table,
  Spin,
  message,
  Space,
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";
import { exportToExcel, exportToCSV, exportToPDF } from "../ExportUtils/exportUtils";

const { Option } = Select;
const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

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

const EventSnapShot = () => {
  const [eventTypes, setEventTypes] = useState([]);
  const [eventNames, setEventNames] = useState([]);
  const [eventType, setEventType] = useState(null);
  const [eventName, setEventName] = useState(null);
  const [frequency, setFrequency] = useState("daily");
  const [meterPhase, setMeterPhase] = useState("SP");
  const [date, setDate] = useState(dayjs());
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);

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
    if (meterNumber && viewType === "network") return { HirerachyType: "Network", Network: meterNumber };
    if (consumerNetwork && viewType === "network") return { HirerachyType: "Network", Network: consumerNetwork };
    if (dtr && viewType === "network") return { HirerachyType: "Network", Network: dtr };
    if (feeder && viewType === "network") return { HirerachyType: "Network", Network: feeder };
    if (substation && viewType === "network") return { HirerachyType: "Network", Network: substation };
    if (viewType === "network") return { HirerachyType: "Network", Network: "ALL" };
    return { HirerachyType: "Office", Network: "ALL" };
  };

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const token = await fetchToken();

        const typeRes = await fetch("/api/server5/MDMS-0.0.1/WS/getEventType", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const typeData = await typeRes.json();
        if (typeData.status) setEventTypes(typeData.data);

        const nameRes = await fetch("/api/server5/MDMS-0.0.1/WS/getEventNames?Event=ALL", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const nameData = await nameRes.json();
        if (nameData.status) setEventNames(nameData.data);
      } catch (err) {
        message.error("Failed to load dropdown data");
      }
    };

    fetchDropdownData();
  }, []);

  const handleGetReport = async () => {
    if (!eventType || !eventName) {
      message.warning("Please select Event Type and Event Name");
      return;
    }

    setLoading(true);
    try {
      const token = await fetchToken();
      const { HirerachyType, Network } = getHierarchyParams();

      const fromDate = date.startOf("day").format("YYYYMMDD");
      const toDate = date.endOf("day").format("YYYYMMDD");

      const url = `/api/server5/MDMS-0.0.1/WS/Events/getEventSnapShotSPReport?EventType=${eventType}&EventName=${eventName}&FromDate=${fromDate}&ToDate=${toDate}&HirerachyType=${HirerachyType}&MeterPhase=${meterPhase}&Network=${Network}&OfficeId=${officeid || "100-0"}&draw=2&length=10&start=0`;

      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.status) {
        setReportData(data.data);
      } else {
        message.error("No report data found");
        setReportData([]);
      }
    } catch (err) {
      console.error(err);
      message.error("Failed to fetch report");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllDataForExport = async () => {
    if (!eventType || !eventName) {
      message.warning("Please select Event Type and Event Name");
      return [];
    }

    try {
      setLoading(true);
      const token = await fetchToken();
      const { HirerachyType, Network } = getHierarchyParams();
      const fromDate = date.startOf("day").format("YYYYMMDD");
      const toDate = date.endOf("day").format("YYYYMMDD");

      const url = `/api/server5/MDMS-0.0.1/WS/Events/getEventSnapShotSPReport?EventType=${eventType}&EventName=${eventName}&FromDate=${fromDate}&ToDate=${toDate}&HirerachyType=${HirerachyType}&MeterPhase=${meterPhase}&Network=${Network}&OfficeId=${officeid || "100-0"}&draw=1&length=10000&start=0`;

      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.status && Array.isArray(data.data)) return data.data;
      return [];
    } catch (err) {
      message.error("Failed to fetch all data for export");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: "S.No", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "SS Name", dataIndex: "SSName", key: "SSName" },
  ];

  return (
    <div style={{ padding: "16px" }}>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <NetworkHeirarchy />
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <FloatingFormItem label="Event Type" required value={eventType}>
            <Select value={eventType} onChange={setEventType} style={{ width: "100%" }}>
              {eventTypes.map((et, idx) => (
                <Option key={idx} value={et.EventName}>{et.EventName}</Option>
              ))}
            </Select>
          </FloatingFormItem>
        </Col>

        <Col span={8}>
          <FloatingFormItem label="Event Name" required value={eventName}>
            <Select value={eventName} onChange={setEventName} style={{ width: "100%" }}>
              {eventNames.map((en, idx) => (
                <Option key={idx} value={en.EventName}>{en.EventName}</Option>
              ))}
            </Select>
          </FloatingFormItem>
        </Col>

        <Col span={8}>
          <Radio.Group value={frequency} onChange={(e) => setFrequency(e.target.value)}>
            <Radio value="daily">Daily</Radio>
            <Radio value="weekly">Weekly</Radio>
            <Radio value="monthly">Monthly</Radio>
          </Radio.Group>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <FloatingFormItem label="Meter Phase" required value={meterPhase}>
            <Select value={meterPhase} onChange={setMeterPhase} style={{ width: "100%" }}>
              <Option value="SP">SP</Option>
              <Option value="TP">TP</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        <Col span={8}>
          <FloatingFormItem label="Date" required value={date}>
            <DatePicker value={date} onChange={setDate} style={{ width: "100%" }} />
          </FloatingFormItem>
        </Col>

        <Col span={8}>
          <Button type="primary" onClick={handleGetReport} className="mdms-export-buttons">
            Get Report
          </Button>
        </Col>
      </Row>

      {/* Export Buttons */}
      <Row style={{ marginBottom: 12 }}>
        <Col span={24}>
          <Space>
            <Button onClick={async () => {
              const allData = await fetchAllDataForExport();
              if (allData.length) exportToExcel(allData, "EventSnapShot.xlsx");
            }} className="mdms-export-buttons">Export Excel</Button>

            <Button onClick={async () => {
              const allData = await fetchAllDataForExport();
              if (allData.length) exportToCSV(allData, "EventSnapShot.csv");
            }} className="mdms-export-buttons">Export CSV</Button>

            <Button onClick={async () => {
              const allData = await fetchAllDataForExport();
              if (allData.length) exportToPDF(allData, "EventSnapShot.pdf");
            }} className="mdms-export-buttons">Export PDF</Button>
          </Space>
        </Col>
      </Row>

      <Spin spinning={loading}>
        <Table
          dataSource={reportData}
          columns={columns}
          rowKey="SNo"
          bordered
          pagination={{ pageSize: 10 }}
        />
      </Spin>
    </div>
  );
};

export default EventSnapShot;
