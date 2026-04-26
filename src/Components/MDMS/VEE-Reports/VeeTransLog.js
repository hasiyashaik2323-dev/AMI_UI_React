import React, { useState, useEffect } from "react";
import { DatePicker, Select, Row, Col, Form, message, Button, Table } from "antd";
import dayjs from "dayjs";
import FloatingFormItem from "../Others/FloatingFormItem";

const { Option } = Select;

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
const vendorsUrl = "/api/server6/MDMS-0.0.1/WS/VEETransLog/getVEETransLogVendor";
const translogUrl = "/api/server6/MDMS-0.0.1/WS/VEETransLog/getVEETransLogSummary";

// 🔹 Fetch token
const fetchToken = async () => {
  try {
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
  } catch (err) {
    console.error(err);
    message.error("Error generating token");
  }
};

const VeeTransLog = () => {
  const [form] = Form.useForm();
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs().add(24, "hour"));
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState("");
  const [selectedProfile, setSelectedProfile] = useState("");

  const [transLogData, setTransLogData] = useState([]);

  // 🔹 Fetch vendors on mount
  useEffect(() => {
    const loadVendors = async () => {
      try {
        setLoading(true);
        const token = await fetchToken();

        const res = await fetch(vendorsUrl, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (data.status && data.data) {
          setVendors(data.data);
        } else {
          message.warning("No vendors found");
        }
      } catch (err) {
        console.error(err);
        message.error("Failed to load vendors");
      } finally {
        setLoading(false);
      }
    };

    loadVendors();
  }, []);

  // Date handlers
  const handleFromChange = (value) => {
    setFromDate(value);
    setToDate(value ? value.add(24, "hour") : null);
  };

  const handleToChange = (value) => {
    setToDate(value);
    setFromDate(value ? value.subtract(24, "hour") : null);
  };

  const columns = [
    { title: "Si.No", dataIndex: "SNo", key: "SNo" },
    { title: "Batch Id", dataIndex: "ID", key: "ID" },
    { title: "HES Vendor", dataIndex: "HESVendor", key: "HESVendor" },
    { title: "Data Profile", dataIndex: "DataProfile", key: "DataProfile" },
    { title: "File Count", dataIndex: "FileCount", key: "FileCount" },
    { title: "Process Start Time", dataIndex: "StartTime", key: "StartTime" },
    { title: "Process End Time", dataIndex: "EndTime", key: "EndTime" },
    { title: "Record Count", dataIndex: "RecordCount", key: "RecordCount" },
    { title: "Duration", dataIndex: "Duration", key: "Duration" },
  ];

  // Fetch TransLog with params
  const fetchTransLog = async () => {
    try {
      const token = await fetchToken();

      const params = new URLSearchParams({
        FromDate: fromDate.format("YYYY-MM-DD HH:mm:ss"),
        ToDate: toDate.format("YYYY-MM-DD HH:mm:ss"),
        Vendor: selectedVendor || "ALL",
        Profile: selectedProfile || "ALL",
      });

      const url = `${translogUrl}?${params.toString()}`;
      console.log("Calling:", url);

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.status && Array.isArray(data.data)) {
        setTransLogData(data.data);
        message.success("TransLog data fetched successfully");
      } else {
        setTransLogData([]);
        message.warning("No TransLog data found");
      }
    } catch (err) {
      console.error(err);
      message.error("Failed to fetch TransLog data");
    }
  };

  const isFormComplete = fromDate && toDate && selectedVendor && selectedProfile;

  return (
    <div style={{ padding: 20 }}>
      <Form form={form} layout="vertical">
        <Row gutter={16}>
          <Col span={6}>
            <FloatingFormItem label="From Date" value={fromDate} required>
              <DatePicker
                showTime
                format="DD-MMM-YYYY HH:mm"
                value={fromDate}
                onChange={handleFromChange}
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          </Col>

          <Col span={6}>
            <FloatingFormItem label="To Date" value={toDate} required>
              <DatePicker
                showTime
                format="DD-MMM-YYYY HH:mm"
                value={toDate}
                onChange={handleToChange}
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          </Col>

          <Col span={6}>
            <FloatingFormItem label="Vendor Names" required value={selectedVendor}>
              <Select
                placeholder="Select Vendor"
                loading={loading}
                allowClear
                value={selectedVendor}
                onChange={(val) => setSelectedVendor(val)}
                style={{ width: "100%" }}
              >
                {vendors.map((v, idx) => (
                  <Option key={idx} value={v.VendorName}>
                    {v.VendorName}
                  </Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>

          <Col span={6}>
            <FloatingFormItem label="Profile Types" required value={selectedProfile}>
              <Select
                value={selectedProfile}
                onChange={(val) => setSelectedProfile(val)}
                style={{ width: "100%" }}
              >
                <Option value="ALL">ALL</Option>
                <Option value="AlarmsProfile">AlarmsProfile</Option>
                <Option value="ALL-InstantaneousProfile">ALL-InstantaneousProfile</Option>
                <Option value="ALL-EventsProfile">ALL-EventsProfile</Option>
                <Option value="EventsProfile">EventsProfile</Option>
                <Option value="ALL-LoadProfile">ALL-LoadProfile</Option>
                <Option value="EndOfBillingProfile">EndOfBillingProfile</Option>
                <Option value="InstantaneousProfile">InstantaneousProfile</Option>
                <Option value="LoadProfile">LoadProfile</Option>
                <Option value="DailyProfile">DailyProfile</Option>
              </Select>
            </FloatingFormItem>
          </Col>
        </Row>

        {isFormComplete && (
          <Row>
            <Col span={24} style={{ display: "flex", justifyContent: "center" }}>
              <Button type="primary" className="mdms-export-buttons" onClick={fetchTransLog}>
                Submit
              </Button>
            </Col>
          </Row>
        )}
      </Form>

      {/* Table for TransLog data */}
      {(transLogData.length > 0) ? (
        <Table
          style={{ marginTop: 20 }}
          columns={columns}
          dataSource={transLogData}
          rowKey={(record, index) => index}
          bordered
          className="custom-pagination-table"
          pagination={{ pageSize: 10 }}
        />
      ):(<p style={{display:'flex', justifyContent:'center', marginTop:'30px'}}>No data Availabile</p>)}
    </div>
  );
};

export default VeeTransLog;
