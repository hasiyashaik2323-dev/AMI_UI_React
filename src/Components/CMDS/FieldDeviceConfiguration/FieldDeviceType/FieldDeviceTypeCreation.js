import { Fragment, useEffect, useState } from "react";
import { Container, Form, Button, Row, Col, Alert } from "react-bootstrap";

const CreateFieldDeviceType = ({ onCancel }) => {
  const [fieldDeviceType, setFieldDeviceType] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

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

  useEffect(() => {
    fetchAccessToken();
  }, []);

  const checkFieldDeviceTypeExists = async () => {
    try {
      if (!fieldDeviceType) return;

      const checkResponse = await fetch(
        `/api/server2/AMI-0.0.1/MC/getFieldDeviceTypeMByFieldDeviceType?fieldDeviceType=${fieldDeviceType}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!checkResponse.ok) {
        console.error("Validation check failed");
        return;
      }

      const result = await checkResponse.json();

      if (result.data) {
        setError(`Field Device Type "${fieldDeviceType}" already exists!`);
        setFieldDeviceType("");
      } else {
        setError("");
      }
    } catch (err) {
      console.error("Validation error:", err.message);
    }
  };

  const handleSave =  async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const payload = {
      code: code,
      description: description,
      fieldDeviceType: fieldDeviceType,
      userId: "pratyusha",
    };

    try {
      const response = await fetch("/api/server2/AMI-0.0.1/MC/saveFieldDeviceTypeM", {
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
      alert("Field Device Type saved successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err.message);
      setError("Failed to save Field Device Type");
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
            <Col xs={4}  >
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span> Field Device Type
                </Form.Label>
                <Form.Control
                  type="text"
                  value={fieldDeviceType}
                  onChange={(e) => setFieldDeviceType(e.target.value)}
                  onBlur={checkFieldDeviceTypeExists}
                  placeholder="Enter Field Device Type"
                />
              </Form.Group>
            </Col>
         
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Code</Form.Label>
                <Form.Control
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter Code"
                />
              </Form.Group>
            </Col>
        
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Description</Form.Label>
                <Form.Control
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter Description"
                />
              </Form.Group>
            </Col>
          </Row>

          {(fieldDeviceType && !error) ? (
            <Row className="m-1">
            <Col className="d-flex gap-2" style={{ margin: "10px" }}>
                <button
                 className="submit-button"
                  onClick={handleSave}
                >
                  Save
                </button>
                <button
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

export default CreateFieldDeviceType;
