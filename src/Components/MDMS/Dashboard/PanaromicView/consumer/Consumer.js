import React, { useEffect, useState } from 'react';
import { MdElectricMeter } from "react-icons/md";
import { Tabs } from "antd";
import ConsumerTabContent from './ConsumerTabContent';
const { TabPane } = Tabs;
const Consumer = ({ meterId }) => {
  const [consumerData, setConsumerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Monthly Usage Pattern");

  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';
  const consumerUrl = '/api/server6/MDMS-0.0.1/WS/getConsumerMeterDetails';

  const fetchToken = async () => {
    const tokenRes = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'password',
        username: 'Admin',
        password: 'Admin@123',
        client_id: 'fooClientId',
        client_secret: 'secret',
      }),
    });
    const tokenData = await tokenRes.json();
    return tokenData.access_token;
  };

  const fetchConsumerDetails = async () => {
    try {
      const token = await fetchToken();
      const res = await fetch(`${consumerUrl}?MeterNumber=${meterId}&ProjectCode=NDMC`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      setConsumerData(result.data?.[0] || null);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (meterId) fetchConsumerDetails();
  }, [meterId]);

  if (loading) return <div className="text-center py-5">Loading...</div>;
  if (!consumerData) return <div className="text-center py-5">No data found for this meter.</div>;

  const DetailRow = ({ label, value, index }) => (
    <li
      className="d-flex align-items-center mb-1 px-2"
      style={{
        flexWrap: "wrap",
        backgroundColor: index % 2 === 0 ? "#ffffff" : "#ffffff",
      }}
    >
      <div className="fw-semibold text-start" style={{ flex: "0 0 30%" }}>
        {label}
      </div>
      <div style={{ flex: "0 0 12%", textAlign: "center" }}>:</div>
      <div style={{ flex: "1" }}>{value || "-"}</div>
    </li>
  );

  const renderRows = (rows) =>
    rows.map((item, idx) => (
      <DetailRow key={idx} index={idx} label={item.label} value={item.value} />
    ));

  const meterDetails = [
    { label: "Meter Number", value: consumerData.MeterNumber },
    { label: "Meter Type", value: consumerData.MeterType },
    { label: "Meter Category", value: consumerData.MeterCategory },
    { label: "Meter Make", value: consumerData.MeterMake },
    { label: "Metering Mode", value: consumerData.MeteringMode },
    { label: "Commissioning Date", value: consumerData.CommissioningDate },
    { label: "Network Hierarchy", value: consumerData.NetworkHierarchy },
    {
      label: "Relay Status",
      value: (
        <span
          className={
            consumerData.RelayStatus === "Connected"
              ? "text-success fw-bold"
              : "text-danger fw-bold"
          }
        >
          {consumerData.RelayStatus}
        </span>
      ),
    },
    { label: "Last Communicated Date", value: consumerData.LastCommunicatedDate },
    { label: "LP Capture Period", value: consumerData.LPCapturePeriod },
    { label: "MF", value: consumerData.MF },
    { label: "DP Interval", value: consumerData.DPInterval },
  ];

  const consumerDetails = [
    { label: "Consumer Name", value: consumerData.ConsumerName },
    { label: "Consumer Number", value: consumerData.ConsumerNumber },
    { label: "Consumer Category", value: consumerData.ConsumerCategoryType },
    { label: "Disconnection Applicable", value: consumerData.DisconnectionApplicable },
    { label: "Sanctioned Load", value: consumerData.SanctionedLoad },
    { label: "Address", value: consumerData.Address },
    { label: "Consumer Type", value: consumerData.ConsumerType },
    { label: "Supply Release Date", value: consumerData.SupplyReleaseDate },
    { label: "Office", value: consumerData.Office },
    { label: "Latitude", value: consumerData.Latitude },
    { label: "Longitude", value: consumerData.Longitude },
    { label: "Vendor Name", value: consumerData.VendorName },
  ];

  const tabs = [
    "Monthly Usage Pattern",
    "Daily Usage Pattern",
    "Meter Location",
    "Outages And Events",
    "Inventory Details",
    "Voltage And Current",
    "Meter Configuration",
    "Load Forecasting",
    "On Demand",
    "Power Connect Disconnect",
    "Peer Consumption",
    "OnDemand Multiple Commands",
    "Meter Reads",
    "Load Profile Demand Parameters",
    "Net Meter Comparision Consumption",
  ];

  return (
    <div className="container my-4">
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card shadow-lg border-0 h-100">
            <div className="card-body">
              <h5 className="card-title border-bottom pb-1">
                <MdElectricMeter className="me-1" size={28} />
                Meter Details
              </h5>
              <ul className="list-unstyled mt-0">{renderRows(meterDetails)}</ul>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card shadow-lg border-0 h-100">
            <div className="card-body">
              <h5 className="card-title border-bottom pb-2">👤 Consumer Details</h5>
              <ul className="list-unstyled mt-0">{renderRows(consumerDetails)}</ul>
            </div>
          </div>
        </div>
      </div>

      {/* Pill-style Tabs using existing Antd CSS */}
      <div className="card shadow-lg border-0 mt-3">
        <div className="card-body">
          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key)}
            type="card"
            tabBarGutter={10}
            className="my-tabs"
            >
            {tabs.map((tab, idx) => (
                <TabPane tab={tab} key={idx + 1}>
                <ConsumerTabContent meterId={meterId} tabName={tab} />
                </TabPane>
            ))}
            </Tabs>
        </div>
      </div>

    </div>
  );
};

export default Consumer;
