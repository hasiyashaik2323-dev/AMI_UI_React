import { Fragment, useEffect, useState } from "react";
import { Container, Form, Button, Row, Col, Alert } from "react-bootstrap";
import "../../../CMDS/CMDS.css";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import { Input } from "antd";

const CreateFieldDeviceMake = ({ onCancel }) => {
  const [makeName, setMakeName] = useState("");
  const [code, setCode] = useState("");
  const [fieldDeviceTypes, setFieldDeviceTypes] = useState([]);
  const [selectedFieldDeviceType, setSelectedFieldDeviceType] = useState("");
  const [selectedFieldDeviceTypeId, setSelectedFieldDeviceTypeId] = useState("");
  const [communicationTypes, setCommunicationTypes] = useState({
    GPRS: false,
    GSM: false,
  });
  const [protocolTypes, setProtocolTypes] = useState({
    TCP: false,
    UDP: false,
  });
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState("");
  const [codeError, setCodeError] = useState("");
  const [loading, setLoading] = useState(true);
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  // 1. Get token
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

  // 2. Get Field Device Types
  const fetchFieldDeviceTypes = async () => {
    try {
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/getAllFieldDeviceTypeMDetails",
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch Field Device Types");

      const result = await response.json();
      setFieldDeviceTypes(result.data || []);
    } catch (err) {
      console.error("Fetch error:", err.message);
      setError("Failed to load Field Device Types");
    }
  };

  useEffect(() => {
    fetchAccessToken();
  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchFieldDeviceTypes();
    }
  }, [accessToken]);

  // Validation: check if name exists
  const checkMakeNameExists = async (name) => {
    if (!name) {
      setNameError("");
      return;
    }
    try {
      const response = await fetch(
        `/api/server2/AMI-0.0.1/MC/getFieldDeviceMakeByName?name=${encodeURIComponent(
          name
        )}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!response.ok) throw new Error("Failed to check Make Name");
      const result = await response.json();
      if (result?.data) {
        setNameError("This Make Name already exists.");
        setMakeName("");
      } else {
        setNameError("");
      }
    } catch (err) {
      console.error("Name check error:", err.message);
      setNameError("Error checking Make Name");
    }
  };

  // Validation: check if code exists
  const checkCodeExists = async (codeValue) => {
    if (!codeValue) {
      setCodeError("");
      return;
    }
    try {
      const response = await fetch(
        `/api/server2/AMI-0.0.1/MC/getFieldDeviceMakeByCode?code=${encodeURIComponent(
          codeValue
        )}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!response.ok) throw new Error("Failed to check Code");
      const result = await response.json();
      if (result?.data) {
        setCodeError("This Code already exists.");
        setCode("");
      } else {
        setCodeError("");
      }
    } catch (err) {
      console.error("Code check error:", err.message);
      setCodeError("Error checking Code");
    }
  };

  // 3. Handle type selection
  const handleFieldDeviceTypeChange = (type) => {
    setSelectedFieldDeviceType(type.fieldDeviceType);
    setSelectedFieldDeviceTypeId(type.id);
    setCommunicationTypes({ GPRS: false, GSM: false });
    setProtocolTypes({ TCP: false, UDP: false });
  };

  // 4. Save
  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const communication = Object.keys(communicationTypes)
      .filter((key) => communicationTypes[key])
      .join(",");

    const protocol = Object.keys(protocolTypes)
      .filter((key) => protocolTypes[key])
      .join(",");

    const payload = {
      code: code,
      communication: communication,
      fieldDeviceTypeId: selectedFieldDeviceTypeId,
      name: makeName,
      protocol: protocol,
      userId: "pratyusha",
    };

    console.log("Saving payload:", payload);

    try {
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/saveFieldDeviceMake",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error("Save failed");

      const result = await response.json();
      console.log("Save successful:", result);
      alert("Field Device Make saved successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err.message);
      setError("Failed to save Field Device Make");
    }
  };

  const isDCUorDirectModem =
    selectedFieldDeviceType === "DCU" || selectedFieldDeviceType === "DIRECTMODEM";

  const isGPRSChecked = communicationTypes.GPRS;

  return (
    <Fragment>
      <Container fluid className="p-1">
        {error && (
          <Alert variant="danger" onClose={() => setError("")} dismissible>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSave} className="m-1 ml-2">
         {/* Make Name */}
<Row>
  <Col xs={10}>
    <FloatingFormItem label="Make Name" value={makeName}>
      <Input
        value={makeName}
        onChange={(e) => setMakeName(e.target.value)}
        onBlur={() => checkMakeNameExists(makeName)}
        placeholder="Enter Make Name"
      />
    </FloatingFormItem>
    {nameError && <span className="text-danger">{nameError}</span>}
  </Col>
</Row>

{/* Code */}
<Row>
  <Col xs={10}>
    <FloatingFormItem label="Code" value={code}>
      <Input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onBlur={() => checkCodeExists(code)}
        placeholder="Enter Code"
      />
    </FloatingFormItem>
    {codeError && <span className="text-danger">{codeError}</span>}
  </Col>
</Row>


          {/* Field Device Types */}
          <Row>
            <Col xs={12}>
              <Form.Group>
                <Form.Label className="mb-2">Field Device Type</Form.Label>
                <div className="mt-2">
                  {fieldDeviceTypes.map((type) => (
                    <Form.Check
                      inline
                      key={type.id}
                      type="radio"
                      name="fieldDeviceType"
                      label={type.fieldDeviceType}
                      checked={selectedFieldDeviceType === type.fieldDeviceType}
                      onChange={() => handleFieldDeviceTypeChange(type)}
                      className="me-3"
                    />
                  ))}
                </div>
              </Form.Group>
            </Col>
          </Row>

          {/* Communication Type */}
          {isDCUorDirectModem && (
            <Row>
              <Col xs={10}>
                <Form.Group>
                  <Form.Label>Communication Type</Form.Label>
                  <div>
                    <Form.Check
                      inline
                      className="me-2"
                      type="checkbox"
                      label="GPRS"
                      checked={communicationTypes.GPRS}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setCommunicationTypes({
                          GPRS: checked,
                          GSM: checked ? false : communicationTypes.GSM,
                        });
                      }}
                    />

                    <Form.Check
                      inline
                      className="me-2"
                      type="checkbox"
                      label="GSM"
                      checked={communicationTypes.GSM}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setCommunicationTypes({
                          GSM: checked,
                          GPRS: checked ? false : communicationTypes.GPRS,
                        });
                      }}
                    />
                  </div>
                </Form.Group>
              </Col>
            </Row>
          )}

          {/* Protocol Type */}
          {isDCUorDirectModem && isGPRSChecked && (
            <Row>
              <Col xs={10}>
                <Form.Group>
                  <Form.Label>Protocol Type</Form.Label>
                  <div>
                    <Form.Check
                      inline
                      className="me-2"
                      type="checkbox"
                      label="TCP"
                      checked={protocolTypes.TCP}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setProtocolTypes({
                          TCP: checked,
                          UDP: checked ? false : protocolTypes.UDP,
                        });
                      }}
                    />

                    <Form.Check
                      inline
                      className="me-2"
                      type="checkbox"
                      label="UDP"
                      checked={protocolTypes.UDP}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setProtocolTypes({
                          UDP: checked,
                          TCP: checked ? false : protocolTypes.TCP,
                        });
                      }}
                    />
                  </div>
                </Form.Group>
              </Col>
            </Row>
          )}

          {/* Buttons */}
          {makeName  && !error ? (
            <Row className="m-1">
    <Col className="d-flex gap-2" style={{ margin: "10px" }}>
      <button
        type="submit"
        className="submit-button"
        onClick={handleSave}
      >
        Save
      </button>
      <button
        type="button"
        className="cancel-button"
        onClick={onCancel}
      >
        Cancel
      </button>
    </Col>
  </Row>
) : (
  <Row className="m-1">
    <Col>
      <button
        type="button"
        className="cancel-button"
        onClick={onCancel}
      >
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

export default CreateFieldDeviceMake;
