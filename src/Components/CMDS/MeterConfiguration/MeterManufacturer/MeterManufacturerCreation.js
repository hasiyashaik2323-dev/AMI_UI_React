import { Fragment, useEffect, useState } from "react";
import { Container, Form, Alert, Row, Col } from "react-bootstrap";

const CreateMeterManufacturer = ({ onCancel }) => {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [miosCode, setMiosCode] = useState("");
  const [loading, setLoading] = useState(false);  
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const saveUrl = "/api/server2/AMI-0.0.1/MC/saveMeterManufacturer";
  const checkNameUrl = "/api/server2/AMI-0.0.1/MC/getMeterManufacturerByName";
  const checkCodeUrl = "/api/server2/AMI-0.0.1/MC/getMeterManufacturerByCode";

  // Fetch OAuth token on mount
  useEffect(() => {
    const fetchAccessToken = async () => {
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

        if (!response.ok) throw new Error("Failed to authenticate");

        const tokenData = await response.json();
        setAccessToken(tokenData.access_token);
      } catch (err) {
        console.error("Token fetch error:", err);
        setError("Authentication failed.");
      }
    };

    fetchAccessToken();
  }, []);

  const checkNameExists = async () => {
    try {
      const res = await fetch(`${checkNameUrl}?name=${encodeURIComponent(name)}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      return data?.data != null;
    } catch {
      return false;
    }
  };

  const checkCodeExists = async () => {
    try {
      const res = await fetch(`${checkCodeUrl}?code=${encodeURIComponent(code)}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      return data?.data != null;
    } catch {
      return false;
    }
  };

  const handleSave =  async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if (await checkNameExists()) {
      alert("Manufacturer Name already exists!");
      setName("");
      return;
    }

    if (await checkCodeExists()) {
      alert("Manufacturer Code already exists!");
      setCode("");
      return;
    }

    const payload = {
      name,
      code,
      miosCode,
      userId: "pratyusha",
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
        throw new Error(errorData.message || "Failed to save Meter Manufacturer");
      }

      alert("Meter Manufacturer created successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err);
      setError(err.message || "Failed to save Meter Manufacturer");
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
            <Col xs={4}>
              <Form.Group controlId="manufacturer-name-input">
                <Form.Label>
                  <span className="text-danger">*</span> Manufacturer Name
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Manufacturer Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Form.Group>
            </Col>

            <Col xs={4}>
              <Form.Group controlId="manufacturer-code-input">
                <Form.Label>
                  <span className="text-danger">*</span> Manufacturer Code
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </Form.Group>
            </Col>

            <Col xs={4}>
              <Form.Group controlId="manufacturer-mios-code-input">
                <Form.Label>MIOS Code</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter MIOS Code"
                  value={miosCode}
                  onChange={(e) => setMiosCode(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>
         {(name && code && !error) ? (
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

export default CreateMeterManufacturer;
