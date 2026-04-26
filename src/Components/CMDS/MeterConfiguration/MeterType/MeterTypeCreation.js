import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert } from "react-bootstrap";

const CreateMeterType = ({ onCancel }) => {
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [typeExists, setTypeExists] = useState(false);
  const [loading, setLoading] = useState(false);

  // API URLs
    
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const saveUrl = "/api/server2/AMI-0.0.1/MC/saveMeterTypeDetails";
  const checkUrl = "/api/server2/AMI-0.0.1/MC/getMeterTypeDetailsByMeterTypes";

  useEffect(() => {
    const fetchAccessToken = async () => {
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
        setError("Authentication failed.");
      }
    };

    fetchAccessToken();
  }, []);

  const checkTypeExists = async () => {
    try {
      const res = await fetch(`${checkUrl}?type=${encodeURIComponent(type)}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const result = await res.json();
      return result?.data != null;
    } catch (err) {
      console.error("Validation error:", err);
      return false;
    }
  };

  const handleSave =  async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const exists = await checkTypeExists();
    if (exists) {
      alert("Meter Type already exists!");
      setType("");
      return;
    }

    const payload = {
      type,
      description,
      ctDenominator: "1",
      ctNumerator: "1",
      voltage: "1",
      minCapacity: "1",
      maxCapacity: "1",
      wiringDescription: description,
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
        const errData = await response.json();
        throw new Error(errData.message || "Failed to save");
      }

      alert("Meter Type created successfully!");
      onCancel();
    } catch (err) {
      console.error("Save failed:", err);
      setError(err.message || "Save failed.");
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
        {typeExists && (
          <Alert variant="warning" onClose={() => setTypeExists(false)} dismissible>
            Meter Type already exists. Please choose another.
          </Alert>
        )}

        <Form className="m-1 ml-2" onSubmit={handleSave}>
          <Row>
            {/* Type */}
            <Col xs={6}>
              <Form.Group controlId="meter-type-input">
                <Form.Label>
                  <span className="text-danger">*</span> Meter Type
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Meter Type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  required
                />
              </Form.Group>
            </Col>

            {/* Description */}
            <Col xs={6}>
              <Form.Group controlId="description-input">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Buttons */}
           {(type && !error) ? (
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

export default CreateMeterType;
