import React, { useEffect, useState, Fragment } from "react";
import {
  Form,
  Input,
  Select,
  Radio,
  Row,
  Col,
  Spin,
  DatePicker,
  Alert,
} from "antd";
import axios from "axios";
import dayjs from "dayjs";

const { Option } = Select;

const NetworkAttributeCreate = ({ onCancel, currentUser }) => {
  const [form] = Form.useForm();
  const [networks, setNetworks] = useState([]);
  const [geoValues, setGeoValues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const networkUrl = "/api/server2/AMI-0.0.1/MC/getAllNetworkHierarchyDetails";
  const geoUrl = "/api/server2/AMI-0.0.1/MC/getGeoDetails";
  const validateLatLngUrl =
    "/api/server2/AMI-0.0.1/MC/getNetworklatitudeAndLongitudeValidation";
  const saveUrl = "/api/server2/AMI-0.0.1/MC/saveNetworkAttributesM";

  /** Fetch OAuth Token */
  useEffect(() => {
    const fetchToken = async () => {
      try {
        const res = await fetch(tokenUrl, {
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

        const token = await res.json();
        setAccessToken(token.access_token);
      } catch (err) {
        console.error("Token error:", err);
        setError("Authentication failed. Please check credentials.");
      }
    };
    fetchToken();
  }, []);

  /** Fetch Networks */
  const fetchNetworks = async () => {
    try {
      const res = await axios.get(networkUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = res.data?.data || [];
      setNetworks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch networks error:", err);
      setError("Failed to load networks");
    }
  };

  useEffect(() => {
    if (accessToken) fetchNetworks();
  }, [accessToken]);

  /** Fetch Geo Values */
  const handleGeoDetailChange = async (e) => {
    const value = e.target.value;
    try {
      const res = await axios.get(`${geoUrl}?input=${value}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = res.data?.data || res.data || [];
      setGeoValues(Array.isArray(data) ? data : [data]);
    } catch (err) {
      setError("Failed to load geo details");
      setGeoValues([]);
    }
  };

  /** Validate Lat/Long */
  const validateLatLong = async () => {
  const latitude = form.getFieldValue("latitude");
  const longitude = form.getFieldValue("longitude");
  const networkId = form.getFieldValue("networkId");
  if (!latitude || !longitude || !networkId) return Promise.resolve();

  try {
    const res = await axios.get(validateLatLngUrl, {
      params: { latitude, longitude, networkId },
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (res.data?.status === false) {
      return Promise.reject(new Error("Invalid Latitude/Longitude for this network"));
    }
    return Promise.resolve();
  } catch (err) {
    return Promise.reject(new Error("Validation service failed"));
  }
};


  /** Save Handler */
  const handleSave = async (values) => {
    setLoading(true);
    setError(null);

    const payload = {
      createdBy: currentUser?.username || "system",
      hierarchy: values.hierarchy,
      input: values.input,
      output: values.output,
      installationDate: values.installationDate
        ? dayjs(values.installationDate).format("YYYY-MM-DD")
        : null,
      warrantyExpiryDate: values.warrantyExpiryDate
        ? dayjs(values.warrantyExpiryDate).format("YYYY-MM-DD")
        : null,
      latitude: values.latitude,
      longitude: values.longitude,
      manufacturer: values.manufacturer,
      model: values.model,
      networkId: values.networkId,
      geoDetails: values.geoTypeValue,
    };

    try {
      const response = await fetch(saveUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save Network Attribute");
      }

      const result = await response.json();
      console.log("Network Attribute created:", result);

      alert("Network Attribute Created Successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err);
      setError(err.message || "Failed to save Network Attribute");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={handleSave}>
        {error && (
          <Alert
            message={error}
            type="error"
            closable
            onClose={() => setError("")}
          />
        )}

        {/* Network Select */}
        <Form.Item
          name="networkId"
          label="Network"
          rules={[{ required: true, message: "Please select a network" }]}
        >
          <Select placeholder="Select Network">
            {networks.map((net) => (
              <Option key={net.id} value={net.id}>
                {net.networkName}
              </Option>
            ))}
          </Select>
        </Form.Item>

        {/* Hierarchy */}
        <Form.Item
          name="hierarchy"
          label="Hierarchy"
          rules={[{ required: true, message: "Please enter hierarchy" }]}
        >
          <Input placeholder="Enter hierarchy" />
        </Form.Item>

        {/* Input & Output KV */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="input" label="Input KV">
              <Input placeholder="Input KV" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="output" label="Output KV">
              <Input placeholder="Output KV" />
            </Form.Item>
          </Col>
        </Row>

        {/* Manufacturer & Model */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="manufacturer" label="Manufacturer">
              <Input placeholder="Manufacturer" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="model" label="Model">
              <Input placeholder="Model" />
            </Form.Item>
          </Col>
        </Row>

        {/* Installation Date & Warranty Expiry */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="installationDate" label="Installation Date">
              <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="warrantyExpiryDate" label="Warranty Expiry Date">
              <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
            </Form.Item>
          </Col>
        </Row>

        {/* Latitude / Longitude */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="latitude"
              label="Latitude"
              rules={[{ validator: validateLatLong }]}
            >
              <Input placeholder="Latitude" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="longitude"
              label="Longitude"
              rules={[{ validator: validateLatLong }]}
            >
              <Input placeholder="Longitude" />
            </Form.Item>
          </Col>
        </Row>

        {/* Geo Detail (Radio) */}
        <Form.Item
          name="geoDetail"
          label="Geo Detail"
          rules={[{ required: true, message: "Please select a geo detail" }]}
        >
          <Radio.Group onChange={handleGeoDetailChange}>
            <Radio value="VILLAGE">Village</Radio>
            <Radio value="BLOCK">Block</Radio>
            <Radio value="PANCHAYAT">Panchayat</Radio>
            <Radio value="DISTRICT">District</Radio>
          </Radio.Group>
        </Form.Item>

        {/* Geo Type Value */}
        <Form.Item
          name="geoTypeValue"
          label="Geo Type Value"
          rules={[{ required: true, message: "Please select a geo type value" }]}
        >
          <Select placeholder="Select Geo Type Value">
            {geoValues.map((val) => (
              <Option key={val.GeoId || val} value={val.GeoId || val}>
                {val.GeoName || val}
              </Option>
            ))}
          </Select>
        </Form.Item>

        {/* Action Buttons */}
        <Row className="m-1">
          <Col className="d-flex gap-2" style={{ margin: "10px" }}>
            <button className="submit-button" type="submit">
              Save
            </button>
            <button className="cancel-button" onClick={onCancel} type="button">
              Cancel
            </button>
          </Col>
        </Row>
      </Form>
    </Spin>
  );
};

export default NetworkAttributeCreate;
