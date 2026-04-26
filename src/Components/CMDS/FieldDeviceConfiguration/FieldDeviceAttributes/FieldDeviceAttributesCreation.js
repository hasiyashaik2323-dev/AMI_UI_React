import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert } from "react-bootstrap";
import { Select,Input } from "antd";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
const { Option } = Select;

// API URLs
const TOKEN_URL = "/api/server2/AMI-0.0.1/oauth/token";
const GET_DEVICES_URL = "/api/server2/AMI-0.0.1/MC/getAllFieldDeviceMDetails";
const SAVE_ATTRIBUTE_URL = "/api/server2/AMI-0.0.1/MC/saveFieldDeviceAttributes";

const CreateFieldDeviceAttribute = ({ onCancel }) => {
  const [deviceId, setDeviceId] = useState("");
  const [attributeName, setAttributeName] = useState("");
  const [attributeValue, setAttributeValue] = useState("");
  const [devices, setDevices] = useState([]);
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // Fetch access token
  const fetchAccessToken = async () => {
    try {
      const response = await fetch(TOKEN_URL, {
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

      if (!response.ok) throw new Error("Failed to authenticate");
      const data = await response.json();
      setAccessToken(data.access_token);
    } catch (err) {
      console.error("Token fetch error:", err.message);
      setError("Authentication failed");
    }
  };

  // Fetch device list
  const fetchDevices = async () => {
    try {
      const response = await fetch(GET_DEVICES_URL, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!response.ok) throw new Error("Failed to fetch devices");

      const data = await response.json();
      setDevices(data.data || []);
    } catch (err) {
      console.error("Device fetch error:", err.message);
      setError("Failed to load field devices");
    }
  };

  useEffect(() => {
    fetchAccessToken();
  }, []);

  useEffect(() => {
    if (accessToken) fetchDevices();
  }, [accessToken]);

  // Save attribute
  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const payload = {
      attributeName,
      attributeValue,
      deviceId,
      userId: "pratyusha",
    };

    try {
      const response = await fetch(SAVE_ATTRIBUTE_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Save failed");

      const result = await response.json();
      console.log("Save successful:", result);
      alert("Field Device Attribute saved successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err.message);
      setError("Failed to save Field Device Attribute");
    }
  };

  return (
    <Fragment>
      <Container fluid className="p-1">
        {error && (
          <Alert variant="danger" onClose={() => setError("")} dismissible>
            {error}
          </Alert>
        )}

        <Form className="m-1 ml-2">
          <Row>
  {/* Device ID */}
  <Col xs={4}>
          <FloatingFormItem label="Device ID" value={deviceId}>
            <Select
              showSearch
              value={deviceId}
              placeholder="Select Device"
              onChange={(value) => setDeviceId(value)}
              style={{ width: "100%" }}
              filterOption={(input, option) =>
                option?.children
                  ?.toLowerCase()
                  .includes(input.toLowerCase())
              }
            >
              {devices.map((device) => (
                <Select.Option key={device.Id} value={device.Id}>
                  {device.FieldDeviceNumber}
                </Select.Option>
              ))}
            </Select>
          </FloatingFormItem>
        </Col>

        {/* Attribute Name */}
        <Col xs={4}>
          <FloatingFormItem
            label={
              <>
                <span className="text-danger">*</span> Attribute Name
              </>
            }
            value={attributeName}
          >
            <Select
              value={attributeName}
              onChange={(value) => setAttributeName(value)}
              placeholder="Select Attribute"
              style={{ width: "100%" }}
            >
              <Select.Option value="">NA</Select.Option>
              <Select.Option value="NIC MAKE">NIC MAKE</Select.Option>
              <Select.Option value="SIM IMSI NUMBER">SIM IMSI NUMBER</Select.Option>
              <Select.Option value="Firmware Version">Firmware Version</Select.Option>
            </Select>
          </FloatingFormItem>
        </Col>

        {/* Attribute Value */}
        <Col xs={4}>
          <FloatingFormItem
            label={
              <>
                <span className="text-danger">*</span> Attribute Value
              </>
            }
            value={attributeValue}
          >
            <Input
              type="text"
              value={attributeValue}
              onChange={(e) => setAttributeValue(e.target.value)}
              placeholder="Enter Attribute Value"
            />
          </FloatingFormItem>
        </Col>
      </Row>

      {/* Buttons */}
      {attributeValue && attributeName && deviceId && !error ? (
        <Row className="m-1">
          <Col className="d-flex gap-2" style={{ margin: "10px" }}>
            <button className="submit-button" onClick={handleSave}>
              Save
            </button>
            <button className="cancel-button" onClick={onCancel}>
              Cancel
            </button>
          </Col>
        </Row>
      ) : (
        <Row className="m-1">
          <Col>
            <button className="cancel-button" onClick={onCancel}>
              Cancel
            </button>
          </Col>
        </Row>
      )}

        </Form>
      </Container>
    </Fragment>
  );
};

export default CreateFieldDeviceAttribute;
