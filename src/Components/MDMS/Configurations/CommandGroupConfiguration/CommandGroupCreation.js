import { useEffect, useState } from "react";
import { Container, Row, Col, Alert, Button } from "react-bootstrap";
import { Form, Input, Select } from "antd";
import FloatingFormItem from "../../Others/FloatingFormItem";

const { Option } = Select;

const CommandGroupCreation = ({ onCancel, onSave }) => {
  const [assetType, setAssetType] = useState(""); // store selected manufacturer Id
  const [meterType, setMeterType] = useState(""); // store selected meter type Id
  const [assetNumber, setAssetNumber] = useState("");

  const [assetTypeOptions, setAssetTypeOptions] = useState([]);
  const [meterTypeOptions, setMeterTypeOptions] = useState([]);
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");

  const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";
  const saveUrl = `/api/server6/MDMS-0.0.1/WS/saveCommandGroupConfiguration`;

  // Fetch token
  const fetchAccessToken = async () => {
    try {
      const tokenResponse = await fetch(tokenUrl, {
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
      if (!tokenResponse.ok) throw new Error("Failed to authenticate");
      const tokenData = await tokenResponse.json();
      setAccessToken(tokenData.access_token);
    } catch (err) {
      console.error("Token fetch error:", err.message);
      setError("Authentication failed");
    }
  };

  const fetchAssetTypes = async (token) => {
    try {
      const res = await fetch("/api/server6/MDMS-0.0.1/WS/getManufacturer", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch Asset Types");
      const data = await res.json();
      if (data.status && Array.isArray(data.data)) setAssetTypeOptions(data.data);
    } catch (err) {
      console.error("Fetch asset types error:", err.message);
      setError("Failed to load Asset Types");
    }
  };

  const fetchMeterTypes = async (token) => {
    try {
      const res = await fetch("/api/server6/MDMS-0.0.1/WS/getMeterType", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch Meter Types");
      const data = await res.json();
      if (data.status && Array.isArray(data.data)) setMeterTypeOptions(data.data);
    } catch (err) {
      console.error("Fetch meter types error:", err.message);
      setError("Failed to load Meter Types");
    }
  };

  useEffect(() => {
    fetchAccessToken();
  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchAssetTypes(accessToken);
      fetchMeterTypes(accessToken);
    }
  }, [accessToken]);

  // Check if all fields are filled
  const allFilled = assetNumber && assetType && meterType;

  const handleSave = async () => {
  const now = new Date().toISOString();
  const username = localStorage.getItem("username") || "unknownUser";

  const payload = {
    createDate: now,
    createdBy: username,
    groupName: assetNumber,
    mtrMake: assetType, // Manufacturer Id
    mtrType: meterType, // MeterType Id
    recordStatus: true,
    serverIp: "127.0.0.1",
    updateBy: "",
    updateDate: now,
    userId: username,
  };

  try {
    const response = await fetch(saveUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error("Failed to save Command Group");
    const result = await response.json();
    console.log("Save success:", result);

    // 🔹 Reload table and close form
    if (onSave) onSave(result);  // refresh table in parent
    if (onCancel) onCancel();    // go back to main page

  } catch (err) {
    console.error("Save error:", err.message);
    setError("Failed to save Command Group");
  }
};


  return (
    <Container>
      {error && <Alert variant="danger">{error}</Alert>}

      <Form layout="vertical">
        <Row className="mb-3">
          <Col md={4}>
            <FloatingFormItem label="Group Name" value={assetNumber} required>
              <Input
                value={assetNumber}
                onChange={(e) => setAssetNumber(e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          <Col md={4}>
            <FloatingFormItem label="Meter Manufacturer" value={assetType} required>
              <Select
                value={assetType}
                onChange={(value) => setAssetType(value)} // value is Id
                placeholder=""
              >
                {assetTypeOptions.map((item) => (
                  <Option key={item.Id} value={item.Id}>
                    {item.MeterManufacturer}
                  </Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>

          <Col md={4}>
            <FloatingFormItem label="Meter Type" value={meterType} required>
              <Select
                value={meterType}
                onChange={(value) => setMeterType(value)} // value is Id
                placeholder=""
              >
                {meterTypeOptions.map((item) => (
                  <Option key={item.Id} value={item.Id}>
                    {item.MeterType}
                  </Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>
        </Row>

        <Row className="mt-3">
          <Col>
            <Button
              variant="secondary"
              className="mdms-export-buttons"
              style={{ margin: 5 }}
              onClick={onCancel}
            >
              Cancel
            </Button>

            {allFilled && (
              <Button
                variant="primary"
                className="mdms-export-buttons"
                onClick={handleSave}
              >
                Save
              </Button>
            )}
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

export default CommandGroupCreation;
