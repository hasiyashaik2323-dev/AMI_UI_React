import { Fragment, useEffect, useState } from "react";
import { Container, Form, Button, Row, Col, Alert } from "react-bootstrap";
import "../../../CMDS/CMDS.css";
/**
 * CreateServiceProvider Component
 * Allows creation of a new Service Provider.
 */
const CreateServiceProvider = ({ onCancel }) => {
  // Form fields
  const [vendorName, setVendorName] = useState("");
  const [vendorCode, setVendorCode] = useState("");
  const [apnName, setApnName] = useState("");
  const [apnUsername, setApnUsername] = useState("");
  const [apnPassword, setApnPassword] = useState("");
  const [loading, setLoading] = useState(false);
  // Access token and error state
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const saveServiceProviderUrl = "/api/server2/AMI-0.0.1/MC/saveServiceproviderM";

  /**
   * Fetch OAuth token on mount
   */
  const fetchAccessToken = async () => {
    console.log("Fetching OAuth token...");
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
      console.log("Access token received:", tokenData.access_token);
      setAccessToken(tokenData.access_token);
    } catch (err) {
      console.error("Token fetch error:", err);
      setError("Authentication failed. Please check your credentials.");
    }
  };

  // Fetch token when component mounts
  useEffect(() => {
    fetchAccessToken();
  }, []);

  /**
   * Handle save (create) Service Provider
   */
  const handleSave =  async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    console.log("Preparing to save Service Provider...");
    const payload = {
      vendorName,
      vendorCode,
      apnName,
      apnUsername,
      apnPassword,
      userId: "pratyusha", // Replace with dynamic user if needed
    };

    console.log("Save payload:", payload);

    try {
      const response = await fetch(saveServiceProviderUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("Save API response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save Service Provider");
      }

      const result = await response.json();
      console.log("Service Provider saved successfully:", result);

      alert("Service Provider created successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err);
      setError(err.message || "Failed to save Service Provider");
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
          {/* Vendor Name */}
          <Row>
            <Col xs={5}>
              <Form.Group controlId="vendor-name-input">
                <Form.Label>
                  <span className="text-danger">*</span> Telecom Operator
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Telecom Operator"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                />
              </Form.Group>
            </Col>

            {/* Vendor Code */}
            <Col xs={5}>
              <Form.Group controlId="vendor-code-input">
                <Form.Label>
                  <span className="text-danger">*</span> Vendor Code
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Vendor Code"
                  value={vendorCode}
                  onChange={(e) => setVendorCode(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* APN Name */}
          <Row>
            <Col xs={4}>
              <Form.Group controlId="apn-name-input">
                <Form.Label>
                  <span className="text-danger">*</span> APN Name
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter APN Name"
                  value={apnName}
                  onChange={(e) => setApnName(e.target.value)}
                />
              </Form.Group>
            </Col>

            {/* APN Username */}
            <Col xs={4}>
              <Form.Group controlId="apn-username-input">
                <Form.Label>
                  <span className="text-danger">*</span> APN Username
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter APN Username"
                  value={apnUsername}
                  onChange={(e) => setApnUsername(e.target.value)}
                />
              </Form.Group>
            </Col>

            {/* APN Password */}
            <Col xs={4}>
              <Form.Group controlId="apn-password-input">
                <Form.Label>
                  <span className="text-danger">*</span> APN Password
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter APN Password"
                  value={apnPassword}
                  onChange={(e) => setApnPassword(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Buttons */} 
         {(vendorName && vendorCode && apnName && apnUsername && apnPassword && !error) ? (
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

export default CreateServiceProvider;
