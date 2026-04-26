import { Fragment, useState, useEffect } from "react";
import { Form, Col, Button, Container, Row, Spinner, Alert } from "react-bootstrap";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import { Input, Radio, Checkbox } from "antd";
/**
 * FieldDeviceMakeUpdate Component
 * Allows updating a Field Device Make by ID.
 */
const FieldDeviceMakeUpdate = ({ data, onCancel }) => {
  const [makeName, setMakeName] = useState("");
  const [code, setCode] = useState("");
  const [fieldDeviceTypes, setFieldDeviceTypes] = useState([]);
  const [selectedFieldDeviceType, setSelectedFieldDeviceType] = useState("");
  const [selectedFieldDeviceTypeId, setSelectedFieldDeviceTypeId] = useState("");
  const [communicationTypes, setCommunicationTypes] = useState({ GPRS: false, GSM: false });
  const [protocolTypes, setProtocolTypes] = useState({ TCP: false, UDP: false });
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  // Get token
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
      setError("Authentication failed");
    }
  };

  // Get all Field Device Types
  const fetchFieldDeviceTypes = async () => {
    const response = await fetch(
      "/api/server2/AMI-0.0.1/MC/getAllFieldDeviceTypeMDetails",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    const result = await response.json();
    setFieldDeviceTypes(result.data || []);
  };

  // Get the Field Device Make by ID
  const fetchFieldDeviceMake = async () => {
    try {
      const response = await fetch(
        `/api/server2/AMI-0.0.1/MC/getFieldDeviceMakeById?id=${data.id}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!response.ok) throw new Error("Failed to fetch Field Device Make");
      const result = await response.json();
      const makeData = result.data;

      setMakeName(makeData.name || "");
      setCode(makeData.code || "");
      setSelectedFieldDeviceTypeId(makeData.fieldDeviceTypeId);

      // Correct mapping: string to object
      setCommunicationTypes({
        GPRS: makeData.communicationType === "GPRS",
        GSM: makeData.communicationType === "GSM",
      });

      setProtocolTypes({
        TCP: makeData.protocolType === "TCP",
        UDP: makeData.protocolType === "UDP",

        
      });
  console.log("Mapped category details:", makeData);  
    } catch (err) {
      console.error(err);
      setError("Failed to load Field Device Make");
    }
  };

  // On mount: get token
  useEffect(() => {
    fetchAccessToken();
  }, []);

  // Once token is ready, get types & record
  useEffect(() => {
    if (accessToken) {
      Promise.all([fetchFieldDeviceTypes(), fetchFieldDeviceMake()]).then(() => {
        setLoading(false);
      });
    }
  }, [accessToken]);

  // Match type name once types & ID are ready
  useEffect(() => {
    if (selectedFieldDeviceTypeId && fieldDeviceTypes.length) {
      const matched = fieldDeviceTypes.find((t) => t.id === selectedFieldDeviceTypeId);
      if (matched) setSelectedFieldDeviceType(matched.fieldDeviceType);
    }
  }, [selectedFieldDeviceTypeId, fieldDeviceTypes]);

  const handleFieldDeviceTypeChange = (type) => {
    setSelectedFieldDeviceType(type.fieldDeviceType);
    setSelectedFieldDeviceTypeId(type.id);
    setCommunicationTypes({ GPRS: false, GSM: false });
    setProtocolTypes({ TCP: false, UDP: false });
  };

  const handleUpdate = async () => {
    const communication = communicationTypes.GPRS ? "GPRS" : communicationTypes.GSM ? "GSM" : "";
    const protocol = protocolTypes.TCP ? "TCP" : protocolTypes.UDP ? "UDP" : "";

    const payload = {
      id: data.id,
      code: code,
      name: makeName,
      fieldDeviceTypeId: selectedFieldDeviceTypeId,
      communication: communication,
      protocol: protocol,
      userId: "pratyusha",
    };

    console.log("Updating:", payload);

    try {
      const response = await fetch("/api/server2/AMI-0.0.1/MC/updateFieldDeviceMake", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Update failed");
      alert("Field Device Make updated successfully!");
      onCancel();
    } catch (err) {
      setError("Failed to update Field Device Make");
    }
  };

  const isDCUorDirectModem = selectedFieldDeviceType === "DCU" || selectedFieldDeviceType === "DIRECTMODEM";
  const isGPRSChecked = communicationTypes.GPRS;

  if (loading) return <Spinner animation="border" />;

  return (
    <Fragment>
      <Container fluid className="p-1">
        {error && (
          <Alert variant="danger" onClose={() => setError("")} dismissible>
            {error}
          </Alert>
        )}

        <Form className="m-1 ml-2">
        {/* Make Name */}
          <Row>
            <Col xs={10} style={{ marginBottom: "10px", marginTop: "10px" }}>
              <FloatingFormItem
                label="Field Device Make NAme"
                value={makeName}
              >
                <Input
                  value={makeName}
                  onChange={(e) => setMakeName(e.target.value)}
                />
              </FloatingFormItem>
            </Col>
          </Row>

          {/* Code */}
          <Row>
            <Col xs={10} style={{ marginBottom: "10px", marginTop: "10px" }}>
              <FloatingFormItem label="Code" value={code}>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </FloatingFormItem>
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
                      onChange={(e) =>
                        setCommunicationTypes({
                          GPRS: e.target.checked,
                          GSM: e.target.checked ? false : communicationTypes.GSM,
                        })
                      }
                    />
                    <Form.Check
                      inline
                      className="me-2"
                      type="checkbox"
                      label="GSM"
                      checked={communicationTypes.GSM}
                      onChange={(e) =>
                        setCommunicationTypes({
                          GSM: e.target.checked,
                          GPRS: e.target.checked ? false : communicationTypes.GPRS,
                        })
                      }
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
                      onChange={(e) =>
                        setProtocolTypes({
                          TCP: e.target.checked,
                          UDP: e.target.checked ? false : protocolTypes.UDP,
                        })
                      }
                    />
                    <Form.Check
                      inline
                      className="me-2"
                      type="checkbox"
                      label="UDP"
                      checked={protocolTypes.UDP}
                      onChange={(e) =>
                        setProtocolTypes({
                          UDP: e.target.checked,
                          TCP: e.target.checked ? false : protocolTypes.TCP,
                        })
                      }
                    />
                  </div>
                </Form.Group>
              </Col>
            </Row>
          )}

          {/* Buttons */}
          <Row className="m-1">
            <Col className="spaced-flex-start">
              <button
                className="submit-button"
                onClick={handleUpdate}
              >
                Update
              </button>
              <button
                className="cancel-button"
                onClick={onCancel}
              >
                Cancel
              </button>
            </Col>
          </Row>
        </Form>
      </Container>
    </Fragment>
  );
};

export default FieldDeviceMakeUpdate;
