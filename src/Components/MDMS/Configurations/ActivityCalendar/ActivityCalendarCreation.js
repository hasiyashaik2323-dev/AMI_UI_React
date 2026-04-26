import React, { useEffect, useState } from "react";
import { Container, Row, Col, Alert, Button } from "react-bootstrap";
import { Form, Input, Select, Table, Spin } from "antd";
import FloatingFormItem from "../../Others/FloatingFormItem";

const { Option } = Select;

const ActivityCalendarCreation = ({ onCancel, onSave }) => {
  const [manufacturerId, setManufacturerId] = useState("");
  const [meterTypeId, setMeterTypeId] = useState("");
  const [calendarName, setCalendarName] = useState("");
  const [configType, setConfigType] = useState("");
  const [assetTypeOptions, setAssetTypeOptions] = useState([]);
  const [meterTypeOptions, setMeterTypeOptions] = useState([]);
  const [calendarData, setCalendarData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(null);

  const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

  // Fetch token
  const fetchToken = async () => {
    try {
      const response = await fetch(tokenUrl, {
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

      if (!response.ok) throw new Error("Failed to fetch token");
      const data = await response.json();
      console.log("Token received");
      setToken(data.access_token);
    } catch (err) {
      console.error("Token fetch error:", err.message);
      setError("Failed to fetch token");
    }
  };

  // Fetch Meter Manufacturer
  const fetchAssetTypes = async (authToken) => {
    try {
      const res = await fetch("/api/server6/MDMS-0.0.1/WS/getManufacturer", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) throw new Error("Failed to fetch Asset Types");
      const data = await res.json();
      if (data.status && Array.isArray(data.data)) setAssetTypeOptions(data.data);
    } catch (err) {
      console.error("Fetch asset types error:", err.message);
      setError("Failed to load Asset Types");
    }
  };

  // Fetch Meter Types
  const fetchMeterTypes = async (authToken) => {
    try {
      const res = await fetch("/api/server6/MDMS-0.0.1/WS/getMeterType", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) throw new Error("Failed to fetch Meter Types");
      const data = await res.json();
      if (data.status && Array.isArray(data.data)) setMeterTypeOptions(data.data);
    } catch (err) {
      console.error("Fetch meter types error:", err.message);
      setError("Failed to load Meter Types");
    }
  };

  // Fetch Calendar Data by Calendar Name
  const fetchCalendarData = async (name, authToken) => {
    if (!name?.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/server6/MDMS-0.0.1/WS/getdaysbycalendername?calendername=${encodeURIComponent(
          name
        )}`,
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      if (!res.ok) throw new Error("Failed to fetch Calendar Data");
      const data = await res.json();
      if (data.status && Array.isArray(data.data)) {
        setCalendarData(data.data);
      } else {
        setCalendarData([]);
      }
    } catch (err) {
      console.error("Fetch calendar data error:", err.message);
      setError("Failed to load Calendar Data");
    } finally {
      setLoading(false);
    }
  };

  // First fetch token, then fetch dropdowns
  useEffect(() => {
    (async () => {
      await fetchToken();
    })();
  }, []);

  // Fetch manufacturer & meter types once token is ready
  useEffect(() => {
    if (token) {
      fetchAssetTypes(token);
      fetchMeterTypes(token);
    }
  }, [token]);

  // all fields required
  const allFilled =
    calendarName?.trim() &&
    manufacturerId !== "" &&
    meterTypeId !== "" &&
    configType !== "";

  const handleSave = () => {
    const payload = {
      calendarName: calendarName.trim(),
      manufacturerId,
      meterTypeId,
      configType,
    };
    onSave?.(payload);
  };

  // Table columns
  const columns = [
    { title: "Day", dataIndex: "DAYS", key: "DAYS" },
    { title: "Time Zones", dataIndex: "COUNT", key: "COUNT" },
  ];

  return (
    <Container>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form layout="vertical">
        {/* Row 1: Manufacturer | Meter Type */}
        <Row className="mb-3">
          <Col md={6}>
            <FloatingFormItem label="Meter Manufacturer" value={manufacturerId} required>
              <Select
                value={manufacturerId}
                onChange={(v) => setManufacturerId(v)}
                placeholder="Select Manufacturer"
                showSearch
                optionFilterProp="children"
                disabled={!token}
              >
                {assetTypeOptions.map((item) => {
                  const id = item.id ?? item.Id;
                  const name = item.name ?? item.MeterManufacturer;
                  return (
                    <Option key={id} value={id}>
                      {name}
                    </Option>
                  );
                })}
              </Select>
            </FloatingFormItem>
          </Col>
          <Col md={6}>
            <FloatingFormItem label="Meter Type" value={meterTypeId} required>
              <Select
                value={meterTypeId}
                onChange={(v) => setMeterTypeId(v)}
                placeholder="Select Meter Type"
                showSearch
                optionFilterProp="children"
                disabled={!token}
              >
                {meterTypeOptions.map((item) => {
                  const id = item.id ?? item.Id;
                  const name = item.name ?? item.MeterType;
                  return (
                    <Option key={id} value={id}>
                      {name}
                    </Option>
                  );
                })}
              </Select>
            </FloatingFormItem>
          </Col>
        </Row>

        {/* Row 2: Calendar Name | Config Type */}
        <Row className="mb-3">
          <Col md={6}>
            <FloatingFormItem label="Calendar Name" value={calendarName} required>
              <Input
                value={calendarName}
                onChange={(e) => {
                    setCalendarName(e.target.value);
                    fetchCalendarData(e.target.value, token);
                }}
                placeholder="Enter calendar name"
                disabled={!token}
              />
            </FloatingFormItem>
          </Col>
          <Col md={6}>
            <FloatingFormItem label="Configuration Type" value={configType} required>
              <Select
                value={configType}
                onChange={(v) => setConfigType(v)}
                placeholder="Select Configuration Type"
                disabled={!token}
              >
                <Option value="day">Day Configuration</Option>
                <Option value="week">Week Configuration</Option>
                <Option value="season">Season Configuration</Option>
              </Select>
            </FloatingFormItem>
          </Col>
        </Row>

        {/* Calendar Data Table */}
        {calendarName?.trim() && (
          <Row className="mb-3">
            <Col md={12}>
              {loading ? (
                <Spin tip="Loading Calendar Data..." />
              ) : (
                <Table
                  rowKey="ID"
                  columns={columns}
                  dataSource={calendarData}
                  pagination={false}
                  className="custom-pagination-table"
                  bordered
                />
              )}
            </Col>
          </Row>
        )}

        {/* Actions */}
        <Row>
          <Col>
            <Button
              onClick={onCancel}
              className="mdms-export-buttons"
              style={{ marginRight: 8 }}
            >
              Cancel
            </Button>
            <Button
              disabled={!allFilled}
              className="mdms-export-buttons"
              onClick={handleSave}
            >
              Add
            </Button>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

export default ActivityCalendarCreation;
