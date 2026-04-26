import { useEffect, useState, Fragment } from "react";
import {
  Form,
  Input,
  Button,
  Select,
  Radio,
  Row,
  Col,
  message,
  Spin,
  DatePicker,
  Alert,
} from "antd";
import axios from "axios";
import dayjs from "dayjs";

const { Option } = Select;

const NetworkAttributeUpdate = ({ data, onCancel }) => {
  const [form] = Form.useForm();
  const [geoValues, setGeoValues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState(null);
  const [networkName, setNetworkName] = useState("");

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const getAttrUrl = `/api/server2/AMI-0.0.1/MC/getNetworkAttributesByNetworkId?networkId=${data.NetworkId}`;
  const geoUrl = "/api/server2/AMI-0.0.1/MC/getGeoDetails";
  const updateUrl = "/api/server2/AMI-0.0.1/MC/updateNetworkAttribtesM";

  /**
   * Fetch OAuth token
   */
  const fetchAccessToken = async () => {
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

    if (!response.ok) throw new Error("Failed to authenticate");

    const tokenData = await response.json();
    return tokenData.access_token;
  };

  /**
   * Fetch existing network attribute details
   */
  const fetchNetworkAttributes = async (token) => {
    const response = await fetch(getAttrUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) throw new Error("Failed to fetch Network Attributes");

    const json = await response.json();
    return json.data?.[0];
  };

  /**
   * Initialize
   */
  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = await fetchAccessToken();
        setAccessToken(token);

        const details = await fetchNetworkAttributes(token);

        if (details) {
          form.setFieldsValue({
            hierarchy: details.hierarchy || "",
            input: details.input || "",
            output: details.output || "",
            manufacturer: details.manufacture || "",
            model: details.model || "",
            installationDate: details.installationDate
              ? dayjs(details.installationDate)
              : null,
            warrantyExpiryDate: details.warrantyExpiryDate
              ? dayjs(details.warrantyExpiryDate)
              : null,
            latitude: details.latitude1 || "",
            longitude: details.longitude1 || "",
            geoDetail: details.GeoTypeText || "",
            geoTypeValue: details.GeoDetails || "",
          });
          setNetworkName(details.networkName || "");
        }
      } catch (err) {
        console.error("Initialization error:", err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [data.networkId, form]);

  /**
   * Handle Geo Detail change
   */
  const handleGeoDetailChange = async (e) => {
    const value = e.target.value;
    form.setFieldsValue({ geoTypeValue: undefined }); // reset

    try {
      const res = await axios.get(`${geoUrl}?input=${value}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const result = res.data?.data || res.data || [];
      setGeoValues(Array.isArray(result) ? result : [result]);
    } catch (err) {
      console.error("Geo error:", err);
      message.error("Failed to load geo details");
      setGeoValues([]);
    }
  };

  /**
   * Submit update
   */
  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const token = await fetchAccessToken();

      const payload = {
        createdBy: "system",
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
        logitude: values.longitude, // API expects "logitude"
        manufacturer: values.manufacturer,
        model: values.model,
        networkId: data.networkId,
        geoDetails: values.geoTypeValue,
      };

      console.log("Update payload:", payload);

      const response = await fetch(updateUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update Network Attribute");
      }

      message.success("Network Attribute updated successfully!");
      onCancel();
    } catch (err) {
      console.error("Update error:", err);
      setError(err.message || "Failed to update Network Attribute");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        {error && (
          <Alert
            message={error}
            type="error"
            closable
            onClose={() => setError(null)}
          />
        )}

        {/* Network Name - Read Only */}
        <Form.Item label="Network">
          <Input value={networkName} readOnly />
        </Form.Item>

        <Form.Item
          name="hierarchy"
          label="Hierarchy"
          rules={[{ required: true, message: "Please enter hierarchy" }]}
        >
          <Input placeholder="Enter hierarchy" />
        </Form.Item>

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

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="latitude" label="Latitude">
              <Input placeholder="Latitude" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="longitude" label="Longitude">
              <Input placeholder="Longitude" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="geoDetail" label="Geo Detail">
          <Radio.Group onChange={handleGeoDetailChange}>
            <Radio value="VILLAGE">Village</Radio>
            <Radio value="BLOCK">Block</Radio>
            <Radio value="PANCHAYAT">Panchayat</Radio>
            <Radio value="DISTRICT">District</Radio>
          </Radio.Group>
        </Form.Item>

        <Form.Item name="geoTypeValue" label="Geo Type Value">
          <Select placeholder="Select Geo Type Value" allowClear>
            {(geoValues || []).map((val) => (
              <Option key={val.GeoId || val} value={val.GeoId || val}>
                {val.GeoName || val}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit">
            Update
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={onCancel}>
            Cancel
          </Button>
        </Form.Item>
      </Form>
    </Spin>
  );
};

export default NetworkAttributeUpdate;
