import { Fragment, useState, useEffect } from "react";
import { Form, Col, Container, Row, Spinner, Alert } from "react-bootstrap";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import {Input,Select} from "antd";
const log = {
  info: console.log.bind(console, "[CreateNetworkType]"),
  error: console.error.bind(console, "[CreateNetworkType]"),
};

const CreateNetworkType = ({ onCancel }) => {
  const [formData, setFormData] = useState({
    parentId: "",
    networkName: "",
    networkCode: "",
    ipMtrReq: false,
    opMtrReq: false,
    capcityApplicable: false,
  });

  const [parentOptions, setParentOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nameError, setNameError] = useState(null);
  const [codeError, setCodeError] = useState(null);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const parentUrl = "/api/server2/AMI-0.0.1/MC/getAllNetworkTypeMDetails";
  const saveUrl = "/api/server2/AMI-0.0.1/MC/saveNetworkTypeM";
  const validateNameUrl =
    "/api/server2/AMI-0.0.1/MC/getNetworkTypeMByNetworkName";
  const validateCodeUrl =
    "/api/server2/AMI-0.0.1/MC/getNetworkTypeMByNetworkCode";

  const fetchAccessToken = async () => {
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

    if (!res.ok) throw new Error("Failed to authenticate");
    const json = await res.json();
    return json.access_token;
  };

  useEffect(() => {
    const initialize = async () => {
      log.info("Initializing...");
      setLoading(true);
      setError(null);

      try {
        const token = await fetchAccessToken();
        const res = await fetch(parentUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const json = await res.json();
        if (!res.ok || !Array.isArray(json.data)) {
          throw new Error("Failed to load parent options");
        }

        setParentOptions(json.data);
        log.info("Parents loaded:", json.data);
      } catch (err) {
        log.error("Error loading parents:", err);
        setError(err.message || "Initialization error");
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    log.info(`Changed ${name} to`, value);
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRadioChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value === "true",
    }));
  };

  const validateName = async (name) => {
    if (!name) return;
    try {
      const token = await fetchAccessToken();
      const res = await fetch(`${validateNameUrl}?networkName=${name}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json?.data) {
        setNameError("Network Type Name already exists");
      } else {
        setNameError(null);
      }
    } catch (err) {
      log.error("Name validation error:", err);
    }
  };

  const validateCode = async (code) => {
    if (!code) return;
    try {
      const token = await fetchAccessToken();
      const res = await fetch(`${validateCodeUrl}?networkCode=${code}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json?.data) {
        setCodeError("Network Type Code already exists");
      } else {
        setCodeError(null);
      }
    } catch (err) {
      log.error("Code validation error:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    log.info("Submitting network type:", formData);
    setLoading(true);
    setError(null);

    const payload = {
      parentId: formData.parentId || "-NA-",
      networkName: formData.networkName,
      networkCode: formData.networkCode,
      ipMtrReq: formData.ipMtrReq,
      opMtrReq: formData.opMtrReq,
      capcityApplicable: formData.capcityApplicable,
      userId: "Admin",
    };

    try {
      const token = await fetchAccessToken();

      const res = await fetch(saveUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        log.error("Save failed:", json);
        throw new Error(json.message || "Save failed");
      }

      log.info("Save successful:", json);
      alert("Network Type saved successfully!");
      onCancel();
    } catch (err) {
      log.error("Error saving:", err);
      setError(err.message || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="text-center p-3">
        <Spinner animation="border" role="status" />
      </Container>
    );
  }

  return (
    <Fragment>
      <Container fluid className="p-1">
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit} className="m-1 ml-2">
          <Row className="mb-3">
            {/* Parent Select */}
            <Col md={4}>
              <FloatingFormItem label="Parent" value={formData.parentId}>
                <Select
                  name="parentId"
                  value={formData.parentId}
                  onChange={handleChange}
                  
                >
                  <option value="">-NA-</option>
                  {parentOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.networkName}
                    </option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>

            {/* Network Type */}
            <Col md={4}>
              <FloatingFormItem
                label="Network Type"
                value={formData.networkName}
                required
                error={nameError}
              >
                <Input
                  type="text"
                  name="networkName"
                  value={formData.networkName}
                  onChange={handleChange}
                  onBlur={() => validateName(formData.networkName)}
                  required
                />
              </FloatingFormItem>
            </Col>

            {/* Network Type Code */}
            <Col md={4}>
              <FloatingFormItem
                label="Network Type Code"
                value={formData.networkCode}
                required
                error={codeError}
              >
                <Input
                  type="text"
                  name="networkCode"
                  value={formData.networkCode}
                  onChange={handleChange}
                  onBlur={() => validateCode(formData.networkCode)}
                  required
                />
              </FloatingFormItem>
            </Col>
          </Row>

          {/* Radios stay as is */}
          <Row>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Input Meter Required</Form.Label>
                <div>
                  <Form.Check
                    inline
                    type="radio"
                    name="ipMtrReq"
                    label="Yes"
                    value="true"
                    checked={formData.ipMtrReq === true}
                    onChange={(e) =>
                      handleRadioChange("ipMtrReq", e.target.value)
                    }
                  />
                  <Form.Check
                    inline
                    type="radio"
                    name="ipMtrReq"
                    label="No"
                    value="false"
                    checked={formData.ipMtrReq === false}
                    onChange={(e) =>
                      handleRadioChange("ipMtrReq", e.target.value)
                    }
                  />
                </div>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group>
                <Form.Label>Output Meter Required</Form.Label>
                <div>
                  <Form.Check
                    inline
                    type="radio"
                    name="opMtrReq"
                    label="Yes"
                    value="true"
                    checked={formData.opMtrReq === true}
                    onChange={(e) =>
                      handleRadioChange("opMtrReq", e.target.value)
                    }
                  />
                  <Form.Check
                    inline
                    type="radio"
                    name="opMtrReq"
                    label="No"
                    value="false"
                    checked={formData.opMtrReq === false}
                    onChange={(e) =>
                      handleRadioChange("opMtrReq", e.target.value)
                    }
                  />
                </div>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group>
                <Form.Label>Capacity Applicable</Form.Label>
                <div>
                  <Form.Check
                    inline
                    type="radio"
                    name="capcityApplicable"
                    label="Yes"
                    value="true"
                    checked={formData.capcityApplicable === true}
                    onChange={(e) =>
                      handleRadioChange("capcityApplicable", e.target.value)
                    }
                  />
                  <Form.Check
                    inline
                    type="radio"
                    name="capcityApplicable"
                    label="No"
                    value="false"
                    checked={formData.capcityApplicable === false}
                    onChange={(e) =>
                      handleRadioChange("capcityApplicable", e.target.value)
                    }
                  />
                </div>
              </Form.Group>
            </Col>
          </Row>

          {/* Buttons */}
          {formData.networkName &&
          formData.networkCode &&
          !nameError &&
          !codeError ? (
            <Row className="m-1">
              <Col className="d-flex gap-2" style={{ margin: "10px" }}>
                <button className="submit-button" type="submit">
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

export default CreateNetworkType;
