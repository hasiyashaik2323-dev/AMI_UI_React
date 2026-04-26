import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert } from "react-bootstrap";
import { Select ,Input} from "antd";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";

const { Option } = Select;

const TOKEN_URL = "/api/server2/AMI-0.0.1/oauth/token";
const GET_DEVICES_URL = "/api/server2/AMI-0.0.1/MC/getAllFieldDeviceMDetails";
const GET_ATTRIBUTE_URL = "/api/server2/AMI-0.0.1/MC/getFieldDeviceAttributebyId";
const UPDATE_ATTRIBUTE_URL = "/api/server2/AMI-0.0.1/MC/updateFieldDeviceAttribute";

const UpdateFieldDeviceAttribut = ({ data, onCancel }) => {
  const [deviceId, setDeviceId] = useState("");
  const [attributeName, setAttributeName] = useState("");
  const [attributeValue, setAttributeValue] = useState("");
  const [devices, setDevices] = useState([]);
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // ✅ Fetch token
  const fetchAccessToken = async () => {
    try {
      const res = await fetch(TOKEN_URL, {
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

      if (!res.ok) throw new Error("Authentication failed");
      const json = await res.json();
      setAccessToken(json.access_token);
    } catch (err) {
      console.error("Token error:", err.message);
      setError("Failed to authenticate");
    }
  };

  // ✅ Fetch attribute details
  const fetchAttributeDetails = async (token) => {
    try {
      const res = await fetch(`${GET_ATTRIBUTE_URL}?id=${data.ATTRIBUTE_ID}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to fetch attribute details");
      const json = await res.json();
      const attr = json.data;

      setAttributeName(attr.attributeName || "");
      setAttributeValue(attr.attributeValue || "");
      setDeviceId(attr.deviceId || "");
    } catch (err) {
      console.error("Fetch attribute error:", err.message);
      setError("Failed to fetch attribute details");
    }
  };

  // ✅ Fetch all devices
  const fetchDevices = async (token) => {
    try {
      const res = await fetch(GET_DEVICES_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to fetch devices");
      const json = await res.json();
      setDevices(json.data || []); 
    } catch (err) {
      console.error("Fetch devices error:", err.message);
      setError("Failed to load devices");
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        await fetchAccessToken();
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchAttributeDetails(accessToken);
      fetchDevices(accessToken);
    }
  }, [accessToken]);

  // ✅ Update logic
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!attributeName || !attributeValue || !deviceId) {
      setError("Please fill all required fields.");
      return;
    }

    const payload = {
      id: data.id,
      attributeName,
      attributeValue,
      deviceId,
      userId: "pratyusha",
    };

    try {
      const res = await fetch(UPDATE_ATTRIBUTE_URL, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Update failed");
      alert("Field Device Attribute updated successfully!");
      onCancel();
    } catch (err) {
      console.error("Update error:", err.message);
      setError("Failed to update Field Device Attribute");
    }
  };

  if (loading) {
    return (
      <Container className="text-center p-3">
        <p>Loading...</p>
      </Container>
    );
  }

  return (
    <Fragment>
      <Container fluid className="p-1">
        {error && (
          <Alert variant="danger" onClose={() => setError("")} dismissible>
            {error}
          </Alert>
        )}

        <Form className="m-1 ml-2" onSubmit={handleUpdate}>
         <Row>
  {/* Device ID */}
  <Col xs={4}>
    <FloatingFormItem
      label={
        <>
          <span className="text-danger">*</span> Device ID
        </>
      }
      value={deviceId}
    >
      <Select
        showSearch
        value={deviceId}
        placeholder="Select Device"
        onChange={(val) => setDeviceId(val)}
        filterOption={(input, option) =>
          option?.children?.toLowerCase().includes(input.toLowerCase())
        }
        style={{ width: "100%" }}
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
        onChange={(val) => setAttributeName(val)}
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
    <Col className="spaced-flex-start">
      <button className="submit-button" type="submit">
        Update
      </button>
      <button className="cancel-button" onClick={onCancel} type="button">
        Cancel
      </button>
    </Col>
  </Row>
) : (
  <Row className="m-1">
    <Col>
      <button className="cancel-button" onClick={onCancel} type="button">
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

export default UpdateFieldDeviceAttribut;
