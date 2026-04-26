import { Fragment, useState, useEffect } from "react";
import { Form, Col, Container, Row, Spinner, Alert } from "react-bootstrap";

/**
 * Scoped logger for MeterMakeUpdate.
 */
const log = {
  info: console.log.bind(console, "[MeterMakeUpdate]"),
  error: console.error.bind(console, "[MeterMakeUpdate]"),
};

/**
 * MeterMakeUpdate Component
 * -------------------------
 * Updates an existing Meter Make.
 *
 * Props:
 *  - data: { MakeId }
 *  - onCancel: () => void
 */
const MeterMakeUpdate = ({ data, onCancel }) => {
  const [meterMakeOptions, setMeterMakeOptions] = useState([]);
  const [formData, setFormData] = useState({
    meterManufacturer: "",
    meterModel: "",
    meterDigit: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API endpoints
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const detailUrl = `/api/server2/AMI-0.0.1/MC/getMeterMakeServiceById?id=${data.MakeId}`;
  const manufacturerUrl = "/api/server2/AMI-0.0.1/MC/findAllMeterMakeWithMeterManfacturer";
  const updateUrl = "/api/server2/AMI-0.0.1/MC/updateMeterMake";

  /**
   * Fetch OAuth token
   */
  const fetchAccessToken = async () => {
    log.info("Requesting access token...");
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

    if (!res.ok) {
      log.error("Token request failed:", res.status);
      throw new Error("Failed to authenticate");
    }

    const json = await res.json();
    log.info("Access token received");
    return json.access_token;
  };

  /**
   * useEffect → Initialize component
   */
  useEffect(() => {
    const initialize = async () => {
      log.info("Initializing MeterMakeUpdate with MakeId:", data.MakeId);
      setLoading(true);
      setError(null);

      try {
        const accessToken = await fetchAccessToken();

        // Fetch manufacturers
        log.info("Fetching meter manufacturers...");
        const manuResp = await fetch(manufacturerUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const manuJson = await manuResp.json();

        if (!manuResp.ok || !manuJson.data || !Array.isArray(manuJson.data)) {
          throw new Error("Invalid manufacturer data");
        }

        const manufacturers = manuJson.data.map((item) => ({
          code: item.code || item.MeterManfacuturerId || "",
          name: item.name || item.label || item.MeterManfacuturer || "",
        }));

        setMeterMakeOptions(manufacturers);
        log.info("Meter manufacturers loaded:", manufacturers);

        // Fetch make details
        log.info("Fetching meter make details...");
        const detailResp = await fetch(detailUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const detailJson = await detailResp.json();

        if (!detailResp.ok || !detailJson.data) {
          throw new Error("Failed to load meter make details");
        }

        const { meterManufacturer, make, meterDigits } = detailJson.data;

        setFormData({
          meterManufacturer: manufacturers.find(
            (m) =>
              m.code.toString().trim().toLowerCase() ===
              meterManufacturer?.toString().trim().toLowerCase()
          )?.code || "",
          meterModel: make || "",
          meterDigit: meterDigits || "",
        });

        log.info("Meter make data loaded:", detailJson.data);
      } catch (err) {
        log.error("Initialization failed:", err);
        setError(err.message || "Initialization failed");
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [data.MakeId]);

  /**
   * handleChange
   * ------------
   * Update form fields as user types.
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    log.info(`Field "${name}" changed to: ${value}`);
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /**
   * handleSubmit
   * ------------
   * Submit updated meter make to backend.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    log.info("Submitting meter make update...");
    setLoading(true);
    setError(null);

    const payload = {
      id: data.MakeId,
      make: formData.meterModel,
      meterDigits: formData.meterDigit,
      meterManufacturer: formData.meterManufacturer,
      userId: "pratyusha",
    };

    log.info("Payload prepared:", payload);

    try {
      const accessToken = await fetchAccessToken();

      const resp = await fetch(updateUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) {
        const errData = await resp.json();
        log.error("Update failed:", errData);
        throw new Error(errData.message || "Failed to update meter make");
      }

      log.info("Meter Make updated successfully!");
      alert("Meter Make updated successfully!");
      onCancel();
    } catch (err) {
      log.error("Update error:", err);
      setError(err.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <Container className="text-center p-3">
        <Spinner animation="border" role="status" />
      </Container>
    );
  }

  // Form rendering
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
                  <option value="">- Select -</option>
                  {meterMakeOptions.map((make, idx) => (
                    <option key={idx} value={make.code}>
                      {make.name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="meterModel">
                <Form.Label>Model</Form.Label>
                <Form.Control
                  type="text"
                  name="meterModel"
                  value={formData.meterModel}
                  onChange={handleChange}
                  placeholder="Enter Meter Model"
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="meterDigit">
                <Form.Label>Meter Digit</Form.Label>
                <Form.Control
                  type="number"
                  name="meterDigit"
                  value={formData.meterDigit}
                  onChange={handleChange}
                  placeholder="Enter Meter Digits"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="m-1">
            <Col className="d-flex gap-2" style={{ margin: "10px" }}>
              <button size="md" className="submit-button" type="submit">
                Update
              </button>
              <button
                size="md"
                className="cancel-button"
                onClick={onCancel}
                type="button"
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

export default MeterMakeUpdate;
