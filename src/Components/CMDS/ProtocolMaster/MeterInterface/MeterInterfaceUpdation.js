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
 * Scoped logger for MeterInterfaceUpdate.
 */
const log = {
  info: console.log.bind(console, "[MeterInterfaceUpdate]"),
  error: console.error.bind(console, "[MeterInterfaceUpdate]"),
};

/**
 * MeterInterfaceUpdate Component
 * ------------------------------
 * Updates an existing Meter Interface.
 *
 * Props:
 *  - data: { id }           // ID of the interface to fetch
 *  - onCancel: () => void   // Callback to close/refresh parent view
 */
const MeterInterfaceUpdate = ({ data, onCancel }) => {
  // State for form fields
  const [formData, setFormData] = useState({
    protocolName: "",
    description: "",
  });

  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API endpoints
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const detailUrl = `/api/server2/AMI-0.0.1/MC/getInterfaceDetailsById?id=${data.id}`;
  const updateUrl = "/api/server2/AMI-0.0.1/MC/updateInterfaceDetails";

  /**
   * Fetch OAuth token.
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
   * Fetch details by ID.
   */
  useEffect(() => {
    const initialize = async () => {
      log.info("Initializing with ID:", data.id);
      setLoading(true);
      setError(null);

      try {
        const token = await fetchAccessToken();

        log.info("Fetching interface details from:", detailUrl);
        const resp = await fetch(detailUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const respJson = await resp.json();

        if (resp.ok && respJson?.status && respJson.data) {
          const { protocolName, description } = respJson.data;

          setFormData({
            protocolName: protocolName || "",
            description: description || "",
          });

          log.info("Interface data loaded:", respJson.data);
        } else {
          log.error("Invalid response:", respJson);
          throw new Error("Failed to load interface data");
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
   * Handle input changes.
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
   * Submit updated interface details.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    log.info("Submitting interface update...");
    setLoading(true);
    setError(null);

    const payload = {
      id: data.id,
      protocolName: formData.protocolName,
      description: formData.description,
      userId: "pratyusha",
    };

    log.info("Payload prepared:", payload);

    try {
      const token = await fetchAccessToken();

      const resp = await fetch(updateUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) {
        const errData = await resp.json();
        log.error("Update failed:", errData);
        throw new Error(errData.message || "Failed to update interface");
      }

      log.info("Interface updated successfully!");
      alert("Interface updated successfully!");
      onCancel();
    } catch (err) {
      log.error("Update error:", err);
      setError(err.message || "Update failed");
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
              <Form.Group controlId="formProtocolName">
                <Form.Label>
                  <span className="text-danger">*</span> Meter Interface
                </Form.Label>
                <Form.Control
                  type="text"
                  name="protocolName"
                  value={formData.protocolName}
                  onChange={handleChange}
                  placeholder="Enter Meter Interface"
                  required
                />
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="formDescription">
                <Form.Label>
                  Description
                </Form.Label>
                <Form.Control
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter Description"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="m-1">
            <Col className="d-flex gap-2" style={{ margin: "10px" }}>
              <Button
                size="md"
                style={{ backgroundColor: "#5cb0e7", borderColor: "#5cb0e7" }}
                type="submit"
              >
                Update
              </Button>
              <Button
                size="md"
                style={{ backgroundColor: "#5cb0e7", borderColor: "#5cb0e7" }}
                onClick={onCancel}
                type="button"
              >
                Cancel
              </Button>
            </Col>
          </Row>
        </Form>
      </Container>
    </Fragment>
  );
};

export default MeterInterfaceUpdate;
