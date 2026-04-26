import React, { useState } from "react";
import { Row, Col, DatePicker, Button, Spin, message } from "antd";
import OfficeComponent from "../../NetworkHeirarichy/OfficeComponent";
import FloatingFormItem from "../../Others/FloatingFormItem";

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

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
  if (tokenData.access_token) {
    return tokenData.access_token;
  } else {
    throw new Error("Failed to generate token");
  }
};

// ✅ Reusable small Feeder/DTR row
const ValueRow = ({ label, value }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      border: "1px solid #e5e7eb",
      padding: "6px 12px",
      borderRadius: "6px",
      marginBottom: "8px",
      fontSize: "14px",
      fontWeight: 500,
      background: "#fff",
    }}
  >
    <span>{label}</span>
    <span style={{ color: "#0078D4", fontWeight: 600 }}>{value}</span>
  </div>
);

// ✅ Reusable Card Box
const InfoCard = ({ title, feederValue, dtrValue }) => (
  <div
    style={{
      background: "#fff",
      borderRadius: "12px",
      padding: "16px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
      marginBottom: "16px",
    }}
  >
    <h6 style={{ color: "#0078D4", fontWeight: 400, marginBottom: "12px" }}>
      {title} <span style={{ color: "#0078D4" }}>ℹ️</span>
    </h6>
    <ValueRow label="Feeder's" value={feederValue || 0} />
    <ValueRow label="DTR's" value={dtrValue || 0} />
  </div>
);

const ManagementSummary = () => {
  const [date, setDate] = useState(null);
  const [office, setOffice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [summaryData, setSummaryData] = useState({});

  const handleSubmit = async () => {
    if (!office || !date) {
      message.warning("Please select both office and date.");
      return;
    }

    setLoading(true);
    try {
      const token = await fetchToken();

      const url = `/api/server6/MDMS-0.0.1/WS/ManagementSummary/getManagementSummaryInfo?Month=${date.format(
        "MMM-YYYY"
      )}&Office=${office}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.status && data.data) {
        const formatted = data.data.reduce((acc, item) => {
          const [key, value] = Object.entries(item)[0];
          acc[key] = value;
          return acc;
        }, {});
        setSummaryData(formatted);
      } else {
        message.error("Failed to fetch management summary");
      }
    } catch (err) {
      console.error(err);
      message.error("Error fetching management summary");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "16px" }}>
      {/* Filters */}
      <Row gutter={16} style={{ marginBottom: "20px" }}>
        <Col xs={24} sm={12} md={8}>
          <OfficeComponent onOfficeChange={setOffice} />
        </Col>
        <Col xs={24} sm={12} md={8} style={{ marginTop: "10px" }}>
          <FloatingFormItem label="Month-Year" value={date}>
            <DatePicker
              picker="month"
              style={{ width: "100%" }}
              format="MMM-YYYY"
              value={date}
              onChange={(value) => setDate(value)}
            />
          </FloatingFormItem>
        </Col>
        <Col xs={24} sm={12} md={8}>
        <div style={{marginTop:'4px'}}>
          <Button
            type="primary"
            className="mdms-buttons"
            onClick={handleSubmit}
            disabled={!office || !date}
          >
            Submit
          </Button>
          </div>
        </Col>
      </Row>

      {loading ? (
        <Spin size="large" />
      ) : (
        <>
          <Row>
            <div className="form-sub-titles">
                <h5 style={{ margin: 0, color: "#fff" }}>Management Summary Dashboard</h5>
            </div>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <InfoCard
                title="High Loss Feeders and DTR's"
                feederValue={summaryData.FeederHighLoss}
                dtrValue={summaryData.DTRHighLoss}
              />
            </Col>
            <Col span={8}>
              <InfoCard
                title="Over Loaded Feeder's and DTR's"
                feederValue={summaryData.FeederOverLoaded}
                dtrValue={summaryData.DTROverLoaded}
              />
            </Col>
            <Col span={8}>
              <InfoCard
                title="Top Feeder and DTR Outages"
                feederValue={summaryData.FeederOutage}
                dtrValue={summaryData.DTROutage}
              />
            </Col>
          </Row>

          <Row>
            <div className="form-sub-titles">
                <h5 style={{ margin: 0, color: "#fff" }}>Power Quality Issues</h5>
            </div>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <InfoCard
                title="Over Voltage Feeders and DTR's"
                feederValue={summaryData.FeederOverVoltage}
                dtrValue={summaryData.DTROverVoltage}
              />
            </Col>
            <Col span={8}>
              <InfoCard
                title="Under Voltage Feeders and DTR's"
                feederValue={summaryData.FeederUnderVoltage}
                dtrValue={summaryData.DTRUnderVoltage}
              />
            </Col>
            <Col span={8}>
              <InfoCard
                title="Current Unbalance Feeders and DTR's"
                feederValue={summaryData.FeederCurrentUnbalance}
                dtrValue={summaryData.DTRCurrentUnbalance}
              />
            </Col>
            <Col span={8}>
              <InfoCard
                title="Frequency Feeders and DTR's"
                feederValue={summaryData.FeederFrequencyIndex}
                dtrValue={summaryData.DTRFrequencyIndex}
              />
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default ManagementSummary;
