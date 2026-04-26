import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert, Table, Spinner } from "react-bootstrap";
import "../../../CMDS/CMDS.css";

const UpdateNotificationTemplate = ({ data, onCancel }) => {
  const [id, setId] = useState("");
  const [type, setType] = useState("");
  const [templateName, setTemplateName] = useState("");
  const [templateIdValue, setTemplateIdValue] = useState("");
  const [content, setContent] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [accessToken, setAccessToken] = useState("");

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  // Reference variable mappings (info table)
  const variableMappings = [
    { id: 1, parameter: "Account Number", variable: "{#accountNo#}" },
    { id: 2, parameter: "Available Balance", variable: "{#balance#}" },
    { id: 3, parameter: "Arrear", variable: "{#arrear#}" },
    { id: 4, parameter: "Prepaid Start Date", variable: "{#startDate#}" },
    { id: 5, parameter: "Recharge Amount", variable: "{#rechargeAmt#}" },
  ];

  // 1. Fetch Token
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
      setInitialLoading(false);
    }
  };

  // 2. Fetch Template by ID
  const fetchTemplateById = async () => {
    try {
      const response = await fetch(
        `/api/server2/AMI-0.0.1/MC/getNotificationTemplateById?id=${data.id}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!response.ok) throw new Error("Failed to fetch template");
      const result = await response.json();

      if (result?.data) {
        const template = result.data;
        setId(template.id);
        setType(template.type || "");
        setTemplateName(template.templateName || "");
        setTemplateIdValue(template.templateId || "");
        setContent(template.content || "");
      }
    } catch (err) {
      console.error("Fetch template error:", err.message);
      setError("Failed to load template details");
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchAccessToken();
  }, []);

  useEffect(() => {
    if (accessToken && data.id) {
      fetchTemplateById();
    }
  }, [accessToken, data.id]);

  // 3. Update handler
  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!templateIdValue || !content) {
      setError("Template ID and Content are required");
      setLoading(false);
      return;
    }

   const payload = {
  id: data.id,
  templateId: templateIdValue,
  content: content,
  templateName: "N/A", // must always be included
  type: "N/A",         // must always be included
  user: "pratyusha",
};


    console.log("Updating payload:", payload);

    try {
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/updateNotificationTemplate",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      if (!response.ok) throw new Error("Update failed");
      const result = await response.json();
      console.log("Update successful:", result);
      alert("Notification Template updated successfully!");
      onCancel();
    } catch (err) {
      console.error("Update error:", err.message);
      setError("Failed to update Notification Template");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <Container className="p-3 text-center">
        <Spinner animation="border" />
        <p>Loading template...</p>
      </Container>
    );
  }

  return (
    <Fragment>
      <Container fluid className="p-2">
        {error && (
          <Alert variant="danger" onClose={() => setError("")} dismissible>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleUpdate} className="m-1 ml-2">
          {/* Template Name & Type */}
          <Row className="mb-3">
            <Col xs={6}>
              <Form.Group>
                <Form.Label>Template Name</Form.Label>
                <Form.Control type="text" value={templateName} disabled />
              </Form.Group>
            </Col>
            <Col xs={6}>
              <Form.Group>
                <Form.Label>Type</Form.Label>
                <Form.Control type="text" value={type} disabled />
              </Form.Group>
            </Col>
          </Row>

          {/* Template ID */}
          <Row className="mb-3">
            <Col xs={6}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span> Template ID
                </Form.Label>
                <Form.Control
                  type="text"
                  value={templateIdValue}
                  onChange={(e) => setTemplateIdValue(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Content */}
          <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span> Content
                </Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Variable Mapping Info */}
          <Row className="mt-4">
            <Col>
              <Alert variant="info">
                <b>Note:</b> Please use the following variables instead of {"{1}, {2}"}.
              </Alert>
              <Table striped bordered hover size="sm">
                <thead>
                  <tr>
                    <th>Sl No.</th>
                    <th>Parameter</th>
                    <th>Variable To be Used</th>
                  </tr>
                </thead>
                <tbody>
                  {variableMappings.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.parameter}</td>
                      <td>{item.variable}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Col>
          </Row>

          {/* Buttons */}
          <Row className="mt-3">
            <Col className="d-flex gap-2">
              <button type="submit" className="submit-button" disabled={loading}>
                {loading ? "Updating..." : "Update"}
              </button>
              <button
                type="button"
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

export default UpdateNotificationTemplate;
