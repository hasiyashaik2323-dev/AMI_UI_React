import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert, Spinner } from "react-bootstrap";
import { Input } from "antd";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";

/**
 * UpdateConsumerGroup Component
 * Allows updating of Consumer Group details (Group Code and Group Name).
 */
const UpdateConsumerGroup = ({ data, onCancel }) => {
  const [grpCode, setGrpCode] = useState("");
  const [grpName, setGrpName] = useState("");
  const [createdBy, setCreatedBy] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const getGroupUrl = `/api/server2/AMI-0.0.1/MC/getConsumerGroupMById?id=${data.id}`;
  const updateGroupUrl = "/api/server2/AMI-0.0.1/MC/updateConsumerGroupM";

  /**
   * Fetch OAuth token
   */
  const fetchAccessToken = async () => {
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
   * Fetch Consumer Group details by ID
   */
  const fetchConsumerGroupDetails = async (accessToken) => {
    const response = await fetch(getGroupUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) throw new Error("Failed to fetch consumer group details");

    const json = await response.json();
    return json.data;
  };

  /**
   * Initialize form data
   */
  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        setError(null);

        const accessToken = await fetchAccessToken();
        const details = await fetchConsumerGroupDetails(accessToken);

        setGrpCode(details.grpCode || "");
        setGrpName(details.grpName || "");
        setCreatedBy(details.createdBy || "");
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
   * Update Consumer Group
   */
  const updateConsumerGroup = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const accessToken = await fetchAccessToken();

      const payload = {
        createdBy: createdBy || "pratyusha", // existing record or default
        grpCode,
        grpName,
        id: data.id,
        updateBy: "pratyusha", // replace with current user
        userId: "pratyusha",   // replace with current user
      };

      console.log("Update payload:", payload);

      const response = await fetch(updateGroupUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update consumer group");
      }

      alert("Consumer Group updated successfully!");
      onCancel();
    } catch (err) {
      console.error("Update error:", err);
      setError(err.message || "Failed to update consumer group");
    } finally {
      setSaving(false);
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

        <Form className="m-1 ml-2" onSubmit={updateConsumerGroup}>
          {/* Group Code */}
          <Row>
            <Col xs={6} style={{ marginBottom: "10px" }}>
  <FloatingFormItem
    label="Group Code"
    value={grpCode}
    required
    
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
    label="Group Name"
    value={grpName}
    required
  >
    <Input
      type="text"
      value={grpName}
      onChange={(e) => setGrpName(e.target.value)}

      
    />
  </FloatingFormItem>
</Col>

          </Row>

          {/* Buttons */}
          <Row className="m-1">
            <Col className="spaced-flex-start">
              <button size="md" className="submit-button" type="submit" disabled={saving}>
                {saving ? "Updating..." : "Update"}
              </button>
              <button size="md" className="cancel-button" onClick={onCancel}>
                Cancel
              </button>
            </Col>
          </Row>
        </Form>
      </Container>
    </Fragment>
  );
};

export default UpdateConsumerGroup;
