import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert } from "react-bootstrap";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import { Input } from "antd";
const CreateConsumerGroup = ({ onCancel }) => {
  const [grpCode, setGrpCode] = useState("");
  const [grpName, setGrpName] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  // 🔑 Fetch Access Token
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

  // ✅ Save Consumer Group
  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!grpCode || !grpName) {
      setError("Both Group Code and Group Name are required");
      setLoading(false);
      return;
    }

    const payload = {
      grpCode: grpCode,
      grpName: grpName,
      userId: "pratyusha", // replace with dynamic logged-in user
    };

    try {
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/saveConsumerGroupM",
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
      alert("Consumer Group saved successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err.message);
      setError("Failed to save Consumer Group");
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
  <Col xs={6} style={{ marginBottom: "10px" }}>
    <FloatingFormItem
      label={
        <>
          <span className="text-danger">*</span> Group Code
        </>
      }
      value={grpCode}
    >
      <Input
        type="text"
        value={grpCode}
        onChange={(e) => setGrpCode(e.target.value)}
       
      />
    </FloatingFormItem>
  </Col>

  <Col xs={6} style={{ marginBottom: "10px" }}>
    <FloatingFormItem
      label={
        <>
          <span className="text-danger">*</span> Group Name
        </>
      }
      value={grpName}
    >
      <Input
        type="text"
        value={grpName}
        onChange={(e) => setGrpName(e.target.value)}
        
      />
    </FloatingFormItem>
  </Col>
</Row>


          {grpCode && grpName && !error ? (
            <Row className="m-1">
              <Col className="d-flex gap-2" style={{ margin: "10px" }}>
                <button
                  className="submit-button"
                  onClick={handleSave}
                  disabled={loading}
                >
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

export default CreateConsumerGroup;
