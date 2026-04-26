import { Fragment, useState, useEffect } from "react";
import {
  Form,
  Button,
  Row,
  Col,
  Container,
  Spinner,
  Alert,
} from "react-bootstrap";

/**
 * Scoped logger for MeterManufacturerUpdate.
 * Makes console output easier to trace.
 */
const log = {
  info: console.log.bind(console, "[MeterManufacturerUpdate]"),
  error: console.error.bind(console, "[MeterManufacturerUpdate]"),
};

/**
 * MeterManufacturerUpdate Component
 * ---------------------------------
 * Updates an existing Meter Manufacturer.
 *
 * Props:
 *  - data: { id }           // ID of the manufacturer to fetch
 *  - onCancel: () => void   // Callback to close/refresh parent view
 */
const MeterManufacturerUpdate = ({ data, onCancel }) => {
  // State for editable form fields
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    miosCode: "",
  });

  // UI state flags
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API endpoints
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const detailUrl = `/api/server2/AMI-0.0.1/MC/getMeterManufacturerById?id=${data.id}`;
  const updateUrl = "/api/server2/AMI-0.0.1/MC/updateMeterManufacturer";

  /**
   * fetchAccessToken
   * ----------------
   * Get OAuth token to authorize API calls.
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
   * ---------------------------------
   * Fetch manufacturer details by ID & prefill form.
   */
  useEffect(() => {
    const initialize = async () => {
      log.info("Initializing with ID:", data.id);
      setLoading(true);
      setError(null);

      try {
        const accessToken = await fetchAccessToken();

        log.info("Fetching manufacturer details from:", detailUrl);
        const resp = await fetch(detailUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const respJson = await resp.json();

        if (resp.ok && respJson?.status && respJson.data) {
          const { name, code, miosCode } = respJson.data;

          // Populate form with fetched data
          setFormData({
            name: name || "",
            code: code || "",
            miosCode: miosCode || "",
          });

          log.info("Manufacturer data loaded:", respJson.data);
        } else {
          log.error("Invalid response:", respJson);
          throw new Error("Failed to load manufacturer data");
        }
      } catch (err) {
        log.error("Initialization failed:", err);
        setError(err.message || "Initialization failed");
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [data.id]);

  /**
   * handleChange
   * ------------
   * Update formData fields as user types.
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
   * Submit updated manufacturer data to the backend.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    log.info("Submitting manufacturer update...");
    setLoading(true);
    setError(null);

    // Prepare payload to match API format
    const payload = {
      id:data.id,
      name: formData.name,
      code: formData.code,
      miosCode: formData.miosCode,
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
        throw new Error(errData.message || "Failed to update manufacturer");
      }

      log.info("Manufacturer updated successfully!");
      alert("Manufacturer updated successfully!");
      onCancel();
    } catch (err) {
      log.error("Update error:", err);
      setError(err.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  // Spinner while loading
  if (loading) {
    return (
      <Container className="text-center p-3">
        <Spinner animation="border" role="status" />
      </Container>
    );
  }

  // Render the update form
  return (
    <Fragment>
      <Container fluid className="p-1">
        {/* Display error if present */}
        {error && (
          <Alert
            variant="danger"
            dismissible
            onClose={() => setError(null)}
          >
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit} className="m-1 ml-2">
          <Row className="mb-3">
            <Col md={4}>
              <Form.Group controlId="formName">
                <Form.Label>
                  <span className="text-danger">*</span> Manufacturer Name
                </Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter Manufacturer Name"
                  required
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="formCode">
                <Form.Label>
                  <span className="text-danger">*</span> Manufacturer Code
                </Form.Label>
                <Form.Control
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="Enter Manufacturer Code"
                  required
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="formMiosCode">
                <Form.Label>MIOS Code</Form.Label>
                <Form.Control
                  type="text"
                  name="miosCode"
                  value={formData.miosCode}
                  onChange={handleChange}
                  placeholder="Enter MIOS Code"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="m-1">
            <Col className="d-flex gap-2" style={{ margin: "10px" }}>
              <button
                size="md"
                className="submit-button"
                type="submit"
              >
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

export default MeterManufacturerUpdate;
