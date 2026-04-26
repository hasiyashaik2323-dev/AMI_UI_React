import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert, Table, Spinner } from "react-bootstrap";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import { Select ,Input} from "antd";
import "../../../CMDS/CMDS.css";


const CreateNotificationTemplate = ({ onCancel }) => {
  const [type, setType] = useState("");
  const [templateName, setTemplateName] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [content, setContent] = useState("");
  const [messageSequence, setMessageSequence] = useState("");
  const [multiPartFlag, setMultiPartFlag] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [accessToken, setAccessToken] = useState("");

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  // ✅ Template Options
  const templateOptions = [
    { value: "CREDIT_LIMIT_MESSAGE", label: "Credit Limit Message" },
    { value: "CURRENT_PREPAID_BALANCE", label: "Current Prepaid Balance" },
    { value: "DISCONNECTION_MESSAGE", label: "Disconnection Message" },
    { value: "LOW_BAL_MESSAGE", label: "Low Bal Message" },
    { value: "RECHARGE_LINK", label: "Recharge-Link" },
    { value: "RECHARGE_MESSAGE", label: "Recharge Message" },
    { value: "RECONNECTION_MESSAGE", label: "Reconnection Message" },
    { value: "THRESHOLD_LIMIT", label: "Threshold Limit" },
    { value: "USAGE_MESSAGE", label: "Usage Message" },
    { value: "WELCOME_MESSAGE", label: "Welcome Message" },
  ];

  // ✅ Variable Mapping Reference
  const variableMappings = [
    { id: 1, parameter: "Account Number", variable: "{#accountNo#}" },
    { id: 2, parameter: "Available Balance", variable: "{#balance#}" },
    { id: 3, parameter: "Arrear", variable: "{#arrear#}" },
    { id: 4, parameter: "Prepaid Start Date", variable: "{#startDate#}" },
    { id: 5, parameter: "Recharge Amount", variable: "{#rechargeAmt#}" },
  ];


  //  Fetch Token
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

  // ✅ Save Handler
  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // validations
    if (!templateId || !templateName || !content) {
      setError("All fields are required");
      setLoading(false);
      return;
    }
    if (multiPartFlag === "true" && !messageSequence) {
      setError("Sequence is required when Multi-part = Yes");
      setLoading(false);
      return;
    }

    // ✅ build payload with actual values
    const payload = {
      content: content,
      messageSequence: messageSequence,
      multiPartFlag: multiPartFlag,
      templateId: templateId,
      templateName: templateName,
      type: type,
      user: "pratyusha", // replace with logged-in user dynamically
    };
 console.log("Saving payload:", payload);
    try {
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/saveNotificationTemplate",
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
      alert("Notification Template Config saved successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err.message);
      setError("Failed to save Notification Template Config - " + err.message );
    } finally {
      setLoading(false);
    }
  };



  return (
    <Fragment>
      <Container fluid className="p-2">
        {error && (
          <Alert variant="danger" onClose={() => setError("")} dismissible>
            {error}
          </Alert>
        )}

        <Form>
          {/* Type + Template Name */}
         <Row className="mb-3">
            {/* Type Dropdown */}
            <Col xs={6}>
              <FloatingFormItem
                label={
                  <>
                    <span className="text-danger">*</span> Type
                  </>
                }
                value={type}
              >
                <Select
                  allowClear
                  value={type}
                  onChange={(value) => setType(value)}
                  style={{ width: "100%" }}
                  placeholder="-- NA --"
                >
                  <Select.Option value="EMAIL">EMAIL</Select.Option>
                  <Select.Option value="SMS">SMS</Select.Option>
                </Select>
              </FloatingFormItem>
            </Col>

            {/* Template Name Dropdown */}
            <Col xs={6}>
              <FloatingFormItem
                label={
                  <>
                    <span className="text-danger">*</span> Template Name
                  </>
                }
                value={templateName}
              >
                <Select
                  allowClear
                  value={templateName}
                  onChange={(value) => setTemplateName(value)}
                  style={{ width: "100%" }}
                  placeholder="-- Select Template --"
                >
                  {templateOptions.map((t) => (
                    <Select.Option key={t.value} value={t.value}>
                      {t.label}
                    </Select.Option>
                  ))}
                </Select>
              </FloatingFormItem>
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
                  placeholder="Enter Template ID"
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Multipart Flag */}
         <Row>
        <Col xs={3} style={{ marginBottom: "10px" }}>
          <FloatingFormItem label="Is this template Multipart?" value={multiPartFlag}>
            <select
              value={multiPartFlag}
              onChange={(e) => setMultiPartFlag(e.target.value)}
              style={{
                width: "100%",
                padding: "6px",
                borderRadius: "4px",
                border: "1px solid #d9d9d9"
              }}
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </FloatingFormItem>
        </Col>
      </Row>


          {/* Sequence (only show if multipart = Y) */}
            {multiPartFlag === "true" && (
              <Row className="mb-3">
                <Col xs={6}>
                  <FloatingFormItem
                    label={
                      <>
                        <span className="text-danger">*</span> Sequence
                      </>
                    }
                    value={messageSequence}
                  >
                    <Input
                      type="number"
                      placeholder="Enter Sequence"
                      value={messageSequence}
                      onChange={(e) => setMessageSequence(e.target.value)}
                    />
                  </FloatingFormItem>
                </Col>
              </Row>
            )}

            {/* Content */}
            <Row className="mb-3">
              <Col>
                <FloatingFormItem
                  label={
                    <>
                      <span className="text-danger">*</span> Content
                    </>
                  }
                  value={content}
                >
                  <Input.TextArea
                    rows={4}
                    placeholder="Enter template content (use variables below)"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                </FloatingFormItem>
              </Col>
            </Row>

            {/* Variable Mapping Table */}
            <Row className="mt-4">
              <Col>
                <Alert variant="info">
                  <b>Note:</b> Please use the following variables instead of {"{1}, {2}"}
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
              <button
                className="submit-button"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? <Spinner animation="border" size="sm" /> : "Save"}
              </button>
              <button className="cancel-button" onClick={onCancel}>
                Cancel
              </button>
            </Col>
          </Row>
        </Form>
      </Container>
    </Fragment>
  );
};

export default CreateNotificationTemplate;
