import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert } from "react-bootstrap";

/**
 * CreateAssetMaster is a React functional component for creating a new Asset Master record.
 * It provides a form to input Asset Type, Asset Number, and Asset Name.
 * Validations are performed via backend APIs before saving.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {Function} props.onCancel - Callback to close the form.
 * @returns {JSX.Element}
 */
const CreateAssetMaster = ({ onCancel }) => {
  // 🔹 State Variables
  const [assetType, setAssetType] = useState("");
  const [assetTypeOptions, setAssetTypeOptions] = useState([]);
  const [assetNumber, setAssetNumber] = useState("");
  const [assetName, setAssetName] = useState("");

  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  // 🔹 Fetch Access Token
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

  // 🔹 Fetch Asset Types
  const fetchAssetTypes = async (token) => {
    try {
      const res = await fetch(
        "/api/server2/AMI-0.0.1/MC/getAllAssetTypeCodeDetails",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error("Failed to fetch Asset Types");
      const data = await res.json();
      setAssetTypeOptions(data.data || []);
    } catch (err) {
      console.error("Fetch asset types error:", err.message);
      setError("Failed to load Asset Types");
    }
  };

  // 🔹 Validate Asset Name
  const validateAssetName = async (name) => {
    try {
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/getValidationForAssetName?assetName=${name}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const data = await res.json();
      return data.valid; // adjust if API response differs
    } catch (err) {
      console.error("Asset Name validation error:", err.message);
      return false;
    }
  };

  // 🔹 Validate Asset Number
  const validateAssetNumber = async (num) => {
    try {
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/getValidationForNodeId?nodeId=${num}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const data = await res.json();
      return data.valid; // adjust if API response differs
    } catch (err) {
      console.error("Asset Number validation error:", err.message);
      return false;
    }
  };

  // 🔹 Save Asset Master
  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    // ✅ Validate first
    const nameValid = await validateAssetName(assetName);
    if (nameValid) {
      setError("Asset Name already exists or invalid");
      setLoading(false);
      return;
    }

    const numberValid = await validateAssetNumber(assetNumber);
    if (numberValid) {
      setError("Asset Number already exists or invalid");
      setLoading(false);
      return;
    }

    const payload = {
      assetName:assetName,
      userId: "Admin", // replace with actual logged-in user
      nodeId: assetNumber,
      assetType:assetType,
    };

    try {
      const res = await fetch(
        "/api/server2/AMI-0.0.1/MC/saveAssetMasterDetails",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) throw new Error("Save failed");
      const result = await res.json();
      console.log("Save successful:", result);
      setSuccess("Asset Master saved successfully!");
      setTimeout(() => onCancel(), 1500);
    } catch (err) {
      console.error("Save error:", err.message);
      setError("Failed to save Asset Master");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Lifecycle
  useEffect(() => {
    fetchAccessToken();
  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchAssetTypes(accessToken);
    }
  }, [accessToken]);

  return (
    <Fragment>
      <Container fluid className="p-2">
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError("")}>
            {error}
          </Alert>
        )}
        {/* {success && (
          <Alert variant="success" dismissible onClose={() => setSuccess("")}>
            {success}
          </Alert>
        )} */}

        <Form onSubmit={handleSave}>
          <Row className="mb-3">
            {/* 🔹 Asset Type */}
            <Col xs={4}>
              <Form.Group controlId="assetType">
                <Form.Label>
                  <span className="text-danger">*</span> Asset Type
                </Form.Label>
                <Form.Control
                  as="select"
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                >
                  <option value="">-- Select --</option>
                  {assetTypeOptions.map((opt) => (
                    <option key={opt.AssetTypeCode} value={opt.AssetTypeCode}>
                      {opt.AssetTypeCode}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>

            {/* 🔹 Asset Number */}
            <Col xs={4}>
              <Form.Group controlId="assetNumber">
                <Form.Label>
                  <span className="text-danger">*</span> Asset Number
                </Form.Label>
                <Form.Control
                  type="text"
                  value={assetNumber}
                  onChange={(e) => setAssetNumber(e.target.value)}
                  placeholder="Enter Asset Number"
                />
              </Form.Group>
            </Col>

            {/* 🔹 Asset Name */}
            <Col xs={4}>
              <Form.Group controlId="assetName">
                <Form.Label>
                  <span className="text-danger">*</span> Asset Name
                </Form.Label>
                <Form.Control
                  type="text"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  placeholder="Enter Asset Name"
                />
              </Form.Group>
            </Col>
          </Row>

         {(assetName && assetNumber && assetType && !error) ? (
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

export default CreateAssetMaster;
