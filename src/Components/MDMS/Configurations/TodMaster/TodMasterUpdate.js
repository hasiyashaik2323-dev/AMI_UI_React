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
 * Scoped logger for TodMasterUpdate.
 */
const log = {
  info: console.log.bind(console, "[TodMasterUpdate]"),
  error: console.error.bind(console, "[TodMasterUpdate]"),
};

/**
 * TodMasterUpdate Component
 * ---------------------------------
 * Updates an existing Tod Master.
 *
 * Props:
 *  - data: { id }           // ID of the Tod Master to fetch
 *  - onCancel: () => void   // Callback to close/refresh parent view
 */
const TodMasterUpdate = ({ data, onCancel }) => {
  // State for editable form fields
  const [formData, setFormData] = useState({
    todName: "",
    profileCode: "",
    description: "",
  });

  // UI state flags
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API endpoints
  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
  const detailUrl = `/api/server5/MDMS-0.0.1/WS/getTodMasterDetailsById?id=${data.id}`;
  const updateUrl = "/api/server5/MDMS-0.0.1/WS/updateTodMaster";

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
   * Fetch Tod Master details by ID & prefill form.
   */
  useEffect(() => {
    const initialize = async () => {
      log.info("Initializing with ID:", data.id);
      setLoading(true);
      setError(null);

      try {
        const accessToken = await fetchAccessToken();

        log.info("Fetching Tod Master details from:", detailUrl);
        const resp = await fetch(detailUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const respJson = await resp.json();

        if (resp.ok && respJson?.status && respJson.data) {
          const { todName, profileCode, description } = respJson.data;

          // Populate form with fetched data
          setFormData({
            todName: todName || "",
            profileCode: profileCode || "",
            description: description || "",
          });

          log.info("Tod Master data loaded:", respJson.data);
        } else {
          log.error("Invalid response:", respJson);
          throw new Error("Failed to load Tod Master data");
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
   * Submit updated Tod Master data to the backend.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    log.info("Submitting Tod Master update...");
    setLoading(true);
    setError(null);

    const payload = {
      id: data.id,
      profileCode: formData.profileCode,
      todName: formData.todName,
      description: formData.description,
      userId: "Chaitanya",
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
        throw new Error(errData.message || "Failed to update Tod Master");
      }

      log.info("Tod Master updated successfully!");
      alert("Tod Master updated successfully!");
      onCancel(); //  Safe and correct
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

        <Form onSubmit={handleSubmit} className="m-1">
          <Row className="mb-3">
            <Col md={4}>
              <Form.Group controlId="formTodName">
                <Form.Label>
                  <span className="text-danger">*</span> Tod Name
                </Form.Label>
                <Form.Control
                  type="text"
                  name="todName"
                  value={formData.todName}
                  onChange={handleChange}
                  placeholder="Enter Tod Name"
                  required
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="formProfileCode">
                <Form.Label>
                  <span className="text-danger">*</span> Profile Code
                </Form.Label>
                <Form.Control
                  type="text"
                  name="profileCode"
                  value={formData.profileCode}
                  onChange={handleChange}
                  placeholder="Enter Profile Code"
                  required
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="formDescription">
                <Form.Label>Description</Form.Label>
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
          <Col className="d-flex justify-content-center gap-2">
            <Button
              size="md"
              className="mdms-buttons"
              type="submit"
            >
              Update
            </Button>
            <Button
              size="md"
              className="mdms-buttons"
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

export default TodMasterUpdate;
