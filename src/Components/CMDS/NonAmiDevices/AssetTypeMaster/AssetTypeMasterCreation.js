import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert } from "react-bootstrap";

const CreateAssetType = ({ onCancel }) => {
  const [assetTypeName, setAssetTypeName] = useState("");
  const [assetTypeCode, setAssetTypeCode] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const fetchAccessToken = async () => {
    try {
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
      setAccessToken(tokenData.access_token);
    } catch (err) {
      console.error("Token fetch error:", err.message);
      setError("Authentication failed");
    }
  };

  useEffect(() => {
    fetchAccessToken();
  }, []);

  // validation for Asset Type Code
  const checkAssetTypeCodeExists = async () => {
    try {
      if (!assetTypeCode) return;

      const checkResponse = await fetch(
        `/api/server2/AMI-0.0.1/MC/getValidationForAssetTypeCode?assetTypeCode=${assetTypeCode}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!checkResponse.ok) {
        console.error("Validation check failed");
        return;
      }

      const result = await checkResponse.json();

      if (result.data) {
        setError(`Asset Type Code "${assetTypeCode}" already exists!`);
        setAssetTypeCode("");
      } else {
        setError("");
      }
    } catch (err) {
      console.error("Validation error:", err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      assetTypeCode: assetTypeCode,
      assetTypeName: assetTypeName,
      userId: "pratyusha", // replace with logged-in user
    };

    try {
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/saveAssetTypeMasterDetails",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error("Save failed");

      const result = await response.json();
      console.log("Save successful:", result);
      alert("Asset Type saved successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err.message);
      setError("Failed to save Asset Type");
    } finally {
      setLoading(false);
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
            <Col xs={6}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span> Asset Type Name
                </Form.Label>
                <Form.Control
                  type="text"
                  value={assetTypeName}
                  onChange={(e) => setAssetTypeName(e.target.value)}
                  placeholder="Enter Asset Type Name"
                />
              </Form.Group>
            </Col>

            <Col xs={6}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span> Asset Type Code
                </Form.Label>
                <Form.Control
                  type="text"
                  value={assetTypeCode}
                  onChange={(e) => setAssetTypeCode(e.target.value)}
                  onBlur={checkAssetTypeCodeExists}
                  placeholder="Enter Asset Type Code"
                />
              </Form.Group>
            </Col>
          </Row>

          {assetTypeName && assetTypeCode && !error ? (
            <Row className="m-1">
              <Col className="d-flex gap-2" style={{ margin: "10px" }}>
                <button className="submit-button" onClick={handleSave} disabled={loading}>
                  {loading ? "Saving..." : "Save"}
                </button>
                <button className="cancel-button" onClick={onCancel}>
                  Cancel
                </button>
              </Col>
            </Row>
          ) : (
            <Row className="m-1">
              <Col>
                <button className="cancel-button" onClick={onCancel}>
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

export default CreateAssetType;
