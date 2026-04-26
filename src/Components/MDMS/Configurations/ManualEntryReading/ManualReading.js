import React, { useState } from "react";
import { Row, Col, Select, Button, DatePicker, Table, message, Modal } from "antd";
import dayjs from "dayjs";
import OfficeComponent from "../../NetworkHeirarichy/OfficeComponent";
import FloatingFormItem from "../../Others/FloatingFormItem";
import ManualReadingOnclick from "./ManualReadingOnclick";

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

const ManualReading = () => {
  const [monthValue, setMonthValue] = useState(null);
  const [subCategory, setSubCategory] = useState("ALL");
  const [billGroup, setBillGroup] = useState("ALL");
  const [billCycle, setBillCycle] = useState("ALL");
  const [routeCode, setRouteCode] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [meternumber, setMeterNumber] = useState('');

  // 🔹 State for modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMeterArgs, setSelectedMeterArgs] = useState([]);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const token = await fetchToken();

      const date = monthValue
        ? dayjs(monthValue).startOf("month").format("YYYYMMDD")
        : dayjs().startOf("month").format("YYYYMMDD");

      const url = `/api/server5/MDMS-0.0.1/WS/getManualEntryReadings?Office=100-0&billCycle=${billCycle}&billGroup=${billGroup}&date=${date}&routeCode=${routeCode}&subCategory=${subCategory}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await res.json();
      if (result.status && result.data) {
        setTableData(result.data);
      } else {
        message.error("No data found!");
      }
    } catch (err) {
      console.error(err);
      message.error("Failed to fetch readings");
    } finally {
      setLoading(false);
    }
  };

  const handleMeterClick = (record, meterNo) => {
    console.log(record);
    const match = record.METER_NUMBER?.match(/myFunction\('(.+)'\)/);
    if (match && match[1]) {
      const args = match[1].split("#").map((val) => (val && val.trim() ? val : "-"));
      setSelectedMeterArgs(record);
      setMeterNumber(meterNo);
      setModalOpen(true);
    }
  };

  const renderValue = (value) => (value && value.toString().trim() ? value : "-");

  const columns = [
    { title: "S.No", dataIndex: "SNO", key: "SNO", render: renderValue },
    { title: "Consumer No", dataIndex: "CONSUMER_NO", key: "CONSUMER_NO", render: renderValue },
    {
      title: "Meter Number",
      dataIndex: "METER_NUMBER",
      key: "METER_NUMBER",
      render: (text, record) => {
        if (!text) return "-";
        const match = text.match(/>(.*?)<\/a>/);
        const meterNo = match ? match[1] : text;

        return (
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleMeterClick(record, meterNo);
            }}
          >
            {meterNo}
          </a>
        );
      },
    },
    { title: "Status", dataIndex: "STATUS", key: "STATUS", render: renderValue },
    { title: "Prev KWH IMP", dataIndex: "PREV_KWH_IMP", key: "PREV_KWH_IMP", render: renderValue },
    { title: "Prev KVAH IMP", dataIndex: "PREV_KVAH_IMP", key: "PREV_KVAH_IMP", render: renderValue },
    { title: "Prev Reading Date", dataIndex: "PREV_READING_DATE", key: "PREV_READING_DATE", render: renderValue },
    { title: "Prst KWH IMP", dataIndex: "PRST_KWH_IMP", key: "PRST_KWH_IMP", render: renderValue },
    { title: "Prst KVAH IMP", dataIndex: "PRST_KVAH_IMP", key: "PRST_KVAH_IMP", render: renderValue },
    { title: "Prst Reading Date", dataIndex: "PRST_READING_DATE", key: "PRST_READING_DATE", render: renderValue },
    { title: "User", dataIndex: "USERNAME", key: "USERNAME", render: renderValue },
    { title: "Comment", dataIndex: "COMMENT", key: "COMMENT", render: renderValue },
  ];

  return (
    <div style={{ padding: 16 }}>
      <Row gutter={16}>
        <Col span={12} style={{ marginBottom: "10px" }}>
          <OfficeComponent />
        </Col>

        <Col span={12} style={{ marginBottom: "10px" }}>
          <FloatingFormItem label="Month" value={monthValue} required>
            <DatePicker
              picker="month"
              format="MMM-YYYY"
              value={monthValue}
              onChange={(date) => setMonthValue(date)}
              style={{ width: "100%" }}
              allowClear
            />
          </FloatingFormItem>
        </Col>

        <Col span={12} style={{ marginBottom: "10px" }}>
          <FloatingFormItem label="Sub-Category Name" value={subCategory}>
            <Select value={subCategory} onChange={setSubCategory} style={{ width: "100%" }}>
              <Option value="ALL">ALL</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        <Col span={12} style={{ marginBottom: "10px" }}>
          <FloatingFormItem label="Bill Group" value={billGroup}>
            <Select value={billGroup} onChange={setBillGroup} style={{ width: "100%" }}>
              <Option value="ALL">ALL</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        <Col span={12} style={{ marginBottom: "10px" }}>
          <FloatingFormItem label="Bill Cycle" value={billCycle}>
            <Select value={billCycle} onChange={setBillCycle} style={{ width: "100%" }}>
              <Option value="ALL">ALL</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        <Col span={12} style={{ marginBottom: "10px" }}>
          <FloatingFormItem label="Route Code" value={routeCode}>
            <Select value={routeCode} onChange={setRouteCode} style={{ width: "100%" }}>
              <Option value="ALL">ALL</Option>
            </Select>
          </FloatingFormItem>
        </Col>
      </Row>

      <Row justify="center" style={{ marginTop: 6, marginBottom: 16 }}>
        <Col>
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

      <Table
        rowKey="SNO"
        columns={columns}
        dataSource={tableData}
        bordered
        loading={loading}
        className="custom-pagination-table"
        pagination={{ pageSize: 5 }}
      />

      {/* 🔹 Modal with component inside */}
      <Modal
        open={modalOpen}
        title="Meter Details"
        centered               // keeps it centered
        style={{ top: 20 }}    // locks vertical position
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={1200}
      >
        <ManualReadingOnclick args={selectedMeterArgs} meternumber={meternumber} />
      </Modal>
    </div>
  );
};

export default ManualReading;
