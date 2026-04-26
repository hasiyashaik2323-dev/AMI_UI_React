import { Fragment, useState, useEffect } from "react";
import { Form, Col, Container, Row, Spinner, Alert } from "react-bootstrap";

const log = {
  info: console.log.bind(console, "[ReLoadNewMeter]"),
  error: console.error.bind(console, "[ReLoadNewMeter]"),
};

const ReLoadNewMeter = ({ onCancel }) => {
  const [formData, setFormData] = useState({
    meterManufacturer: "",
    meterModel: "",
    meterDigit: "",
  });

  const [manufacturerOptions, setManufacturerOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const manufacturerUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterManufacturerDetails";
  const saveUrl = "/api/server2/AMI-0.0.1/MC/saveMeterMakeService";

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
        const res = await fetch(manufacturerUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const json = await res.json();
        if (!res.ok || !Array.isArray(json.data)) {
          throw new Error("Failed to load manufacturer options");
        }

        const manufacturers = json.data.map((m) => ({
          code: m.id || m.code || "",
          name: m.name || m.label || "",
        }));

        setManufacturerOptions(manufacturers);
        log.info("Manufacturers loaded:", manufacturers);
      } catch (err) {
        log.error("Error loading manufacturers:", err);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    log.info("Submitting meter make:", formData);
    setLoading(true);
    setError(null);

    const payload = {
      make: formData.meterModel,
      meterDecimal: "0",
      meterDigits: formData.meterDigit,
      meterManufacturer: formData.meterManufacturer,
      userId: "pratyusha",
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
      alert("Meter Make saved successfully!");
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
            <Col md={4}>
              <Form.Group controlId="meterManufacturer">
                <Form.Label>
                  <span className="text-danger">*</span> Meter Manufacturer
                </Form.Label>
                <Form.Control
                  as="select"
                  name="meterManufacturer"
                  value={formData.meterManufacturer}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select Manufacturer --</option>
                  {manufacturerOptions.map((mfr, index) => (
                    <option key={index} value={mfr.code}>
                      {mfr.name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="meterModel">
                <Form.Label>
                  <span className="text-danger">*</span> Model
                </Form.Label>
                <Form.Control
                  type="text"
                  name="meterModel"
                  value={formData.meterModel}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="meterDigit">
                <Form.Label>
                  <span className="text-danger">*</span> Meter Digit
                </Form.Label>
                <Form.Control
                  type="number"
                  name="meterDigit"
                  value={formData.meterDigit}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

        {(formData.meterDigit && formData.meterManufacturer && formData.meterModel && !error) ? (
            <Row className="m-1">
            <Col className="d-flex gap-2" style={{ margin: "10px" }}>
                <button
                 className="submit-button"
                  onClick={handleSubmit}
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

export default ReLoadNewMeter;
