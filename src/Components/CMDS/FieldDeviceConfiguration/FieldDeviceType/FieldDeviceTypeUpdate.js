import { Fragment, useState, useEffect } from "react";
import { Form, Col, Button, Container, Row, Spinner, Alert } from "react-bootstrap";

/**
 * FieldDeviceTypeUpdate Component
 * Allows updating of Field Device Type details such as Code, Description, and FieldDeviceType.
 */
const FieldDeviceTypeUpdate = ({ data, onCancel }) => {
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [fieldDeviceType, setFieldDeviceType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const getFieldDeviceTypeUrl = `/api/server2/AMI-0.0.1/MC/getFieldDeviceTypeMById?id=${data.id}`;
  const updateFieldDeviceTypeUrl = "/api/server2/AMI-0.0.1/MC/updateFieldDeviceTypeM";

  /**
   * Fetch OAuth token
   */
  const fetchAccessToken = async () => {
    console.log("Fetching access token...");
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
    return tokenData.access_token;
  };

  /**
   * Fetch Field Device Type details by ID
   */
  const fetchFieldDeviceTypeDetails = async (accessToken) => {
    console.log("Fetching Field Device Type details...");
    const response = await fetch(getFieldDeviceTypeUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) throw new Error("Failed to fetch field device type details");

    const json = await response.json();
    return json.data;
  };

  /**
   * Initialize data
   */
  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        setError(null);

        const accessToken = await fetchAccessToken();
        const details = await fetchFieldDeviceTypeDetails(accessToken);

        setCode(details.code || "");
        setDescription(details.description || "");
        setFieldDeviceType(details.fieldDeviceType || "");

      } catch (err) {
        console.error("Initialization error:", err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [data.id]);

  /**
   * Update Field Device Type
   */
  const updateFieldDeviceType = async () => {
    setLoading(true);
    setError(null);

    try {
      const accessToken = await fetchAccessToken();

      const payload = {
        id: data.id,
        code: code,
        description: description,
        fieldDeviceType: fieldDeviceType,
        userId: "pratyusha", // Replace with actual userId as needed
      };

      console.log("Update payload:", payload);

      const response = await fetch(updateFieldDeviceTypeUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update field device type");
      }

      alert("Field Device Type updated successfully!");
      onCancel();
    } catch (err) {
      console.error("Update error:", err);
      setError(err.message || "Failed to update field device type");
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
          <Alert variant="danger" onClose={() => setError(null)} dismissible>
            {error}
          </Alert>
        )}

        <Form className="m-1 ml-2">
          {/* Code */}

          {/* Field Device Type */}
          <Row>
            <Col xs={10}>
              <Form.Group controlId="field-device-type-input">
                <Form.Label>Field Device Type</Form.Label>
                <Form.Control
                  type="text"
                  value={fieldDeviceType}
                  onChange={(e) => setFieldDeviceType(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>
          
          <Row>
            <Col xs={10}>
              <Form.Group controlId="field-device-code-input">
                <Form.Label>Field Device Code</Form.Label>
                <Form.Control
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Description */}
          <Row>
            <Col xs={10}>
              <Form.Group controlId="field-device-description-input">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          

          {/* Buttons */}
          <Row className="m-1">
            <Col className="spaced-flex-start" >
              <button
                size="md"
                className="submit-button"
                onClick={updateFieldDeviceType}
              >
                Update
              </button>
              <button
                size="md"
                className="cancel-button"
                onClick={onCancel}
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

export default FieldDeviceTypeUpdate;
