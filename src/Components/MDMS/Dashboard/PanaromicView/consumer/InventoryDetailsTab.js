import React, { useEffect, useState } from "react";
import { Table, Row, Col, Spin, message } from "antd";

const tokenUrl = "/api/server2/MDMS-0.0.1/oauth/token";
const meterInventoryUrl = "/api/server4/MDMS-0.0.1/WS/getMeterInventoryDetails";
const consumerInventoryUrl = "/api/server4/MDMS-0.0.1/WS/getConsumerInventoryDetails";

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
  return tokenData.access_token;
};

const InventoryDetailsTab = ({ meterId }) => {
  const [meterData, setMeterData] = useState([]);
  const [consumerData, setConsumerData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchInventoryDetails = async () => {
    try {
      setLoading(true);
      const token = await fetchToken();

      const [meterRes, consumerRes] = await Promise.all([
        fetch(`${meterInventoryUrl}?MeterNumber=${meterId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${consumerInventoryUrl}?MeterNumber=${meterId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const meterJson = await meterRes.json();
      const consumerJson = await consumerRes.json();

      setMeterData(meterJson?.data || []);
      setConsumerData(consumerJson?.data || []);
    } catch (error) {
      console.error("Error fetching inventory details:", error);
      message.error("Failed to load Inventory Details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (meterId) {
      fetchInventoryDetails();
    }
  }, [meterId]);

  if (loading) return <Spin tip="Loading Inventory Details..." />;

  // Generate columns with width to fix header issue in scroll
  const columns = [
  {
    title: "Event Name",
    dataIndex: "EventName",
    key: "EventName",
    align: "left",
  },
  {
    title: "Effective Date",
    dataIndex: "EffectiveDate",
    key: "EffectiveDate",
    align: "center",
    render: (date) => (date ? new Date(date).toLocaleString() : "-"), // format null safely
  },
  {
    title: "Description",
    dataIndex: "Description",
    key: "Description",
    align: "left",
  },
];


  return (
    <Row gutter={16} style={{ padding: "5px" }}>
      <Col span={12}>
      <div className="paranomic-table">
        <h6 className="fw-bold">Meter Inventory Details</h6>
        <Table
          dataSource={meterData}
          columns={columns}
          className="custom-tables"
          rowKey={(record, idx) => idx}
          pagination={false}
          bordered
        />
        </div>
      </Col>
      <Col span={12}>
      <div className="paranomic-table" style={{  overflowY: "auto", paddingBottom:'15px' }}>
        <h6 className="fw-bold">Consumer Inventory Details</h6>
        <Table
          dataSource={consumerData}
          columns={columns}
          className="custom-tables"
          rowKey={(record, idx) => idx}
          pagination={false}
          bordered
        />
        </div>
      </Col>
    </Row>
  );
};

export default InventoryDetailsTab;
