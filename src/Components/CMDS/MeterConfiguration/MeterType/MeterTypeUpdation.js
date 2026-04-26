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
import axios from "axios";

/**
 * Simple logger utility scoped to this component.
 */
const log = {
  info: console.log.bind(console, "[MeterTypeUpdate]"),
  warn: console.warn.bind(console, "[MeterTypeUpdate]"),
  error: console.error.bind(console, "[MeterTypeUpdate]"),
};

/**
 * MeterTypeUpdate Component
 * -------------------------
 * Fetches a Meter Type by ID, allows editing, and updates it via the API.
 *
 * Props:
 *  - data: { id }               // ID of the meter type to load
 *  - onCancel: () => void       // Callback to close/cancel the form
 */
const MeterTypeUpdate = ({ data, onCancel }) => {
  // formData stores the editable fields for the meter type
  const [formData, setFormData] = useState({
    id: "",
    type: "",
    wiringDescription: "",
  });

  // loading toggles the spinner UI
  const [loading, setLoading] = useState(true);

  // error holds any error message to display in an Alert
  const [error, setError] = useState(null);

  // OAuth & API endpoints
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const meterTypeDetailUrl = `/api/server2/AMI-0.0.1/MC/getMeterTypeDetailsById?id=${data.id}`;
  const updateUrl = "/api/server2/AMI-0.0.1/MC/updateMeterTypeDetails";

  /**
   * fetchAccessToken
   * ----------------
   * Requests an OAuth token for subsequent API calls.
   *
   * @returns {Promise<string>} Bearer token string
   * @throws Will throw if authentication fails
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
      log.error("Authentication failed:", res.status, res.statusText);
      throw new Error("Failed to authenticate");
    }

    const json = await res.json();
    log.info("Access token received");
    return json.access_token;
  };

  /**
   * useEffect → initialize
   * ----------------------
   * On mount (or when data.id changes):
   * 1. Fetch access token
   * 2. Load meter type details
   * 3. Populate formData
   */
  useEffect(() => {
    const initialize = async () => {
      log.info("Initializing component with ID:", data.id);
      setLoading(true);
      setError(null);

      try {
        // Step 1: OAuth
        const accessToken = await fetchAccessToken();

        // Step 2: GET meter type details
        log.info("Fetching meter type details from:", meterTypeDetailUrl);
        const resp = await axios.get(meterTypeDetailUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        // Step 3: Validate & set form data
        if (resp.data?.status && resp.data.data) {
          const { id, type, wiringDescription } = resp.data.data;
          setFormData({
            id,
            type: type || "",
            wiringDescription: wiringDescription || "",
          });
          log.info("Meter type details loaded:", resp.data.data);
        } else {
          log.error("Invalid response format:", resp.data);
          throw new Error("Failed to load meter type details");
        }
      } catch (err) {
        log.error("Initialization error:", err);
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
   * Update formData state as inputs change.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} e
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    log.info(`Field "${name}" changed to:`, value);
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /**
   * handleSubmit
   * ------------
   * Gathers the current formData, augments it with required dummy fields,
   * re-authenticates, and sends the update payload.
   *
   * @param {React.FormEvent} e
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    log.info("Submitting update...");

    // Prepare the payload with both real & dummy fields
          const payload = {
          id: formData.id,
          type: formData.type,
          wiringDescription: formData.wiringDescription,
          ctDenominator: "1",
          ctNumerator: "1",
         // description: null,     // ✅ never comes from formData
          maxCapacity: "1",
          minCapacity: "1",
          voltage: "1",
          userId: "pratyusha",
        };

    log.info("Payload prepared:", payload);

    setLoading(true);
    setError(null);

    try {
      // Re-use OAuth before update
      const accessToken = await fetchAccessToken();



      const response = await fetch("/api/server2/AMI-0.0.1/MC/updateMeterTypeDetails", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });


       if (!response.ok) {
        const errorData = await response.json();
       // console.error("Update failed:", errorData);
        throw new Error(errorData.message || "Failed to update meter make");
      }

      console.log("Meter Type updated successfully!");
      alert("Meter Type updated successfully!");

       // Optionally redirect or show a message
      onCancel(); // For now we just cancel/close the form
    } catch (err) {
      log.error("Update error:", err);
      setError(err.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  // Render spinner while loading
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
        {/* Error alert */}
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
            <Col md={6}>
              <Form.Group controlId="formMeterType">
                <Form.Label>
                  <span className="text-danger">*</span> Meter Type
                </Form.Label>
                <Form.Control
                  type="text"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  placeholder="Enter Meter Type"
                  required
                />
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="formWiringDescription">
                <Form.Label>
                  <span className="text-danger">*</span> Wiring Description
                </Form.Label>
                <Form.Control
                  type="text"
                  name="wiringDescription"
                  value={formData.wiringDescription}
                  onChange={handleChange}
                  placeholder="Enter Wiring Description"
                  required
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

export default MeterTypeUpdate;
