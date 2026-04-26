import { Fragment, useEffect, useState } from "react";
import { Container, Form, Button, Row, Col } from "react-bootstrap";

const MeterStatusCreation = ({ onCancel }) => {
  const [groupOptions, setGroupOptions] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [meterStatus, setMeterStatus] = useState("");
  const [description, setDescription] = useState("");
  const [statusCode, setStatusCode] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);  
  const tokenUrl = "/api/server4/AMI-0.0.1/oauth/token";

  // Fetch access token and group options
  const fetchGroups = async () => {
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
      const token = tokenData.access_token;
      setAccessToken(token);

      const dataResponse = await fetch("/api/server4/AMI-0.0.1/MC/getAllMeterStatusGroupDetails", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!dataResponse.ok) throw new Error("Failed to fetch group options");
      const responseData = await dataResponse.json();
      setGroupOptions(responseData.data || []);
    } catch (err) {
      console.error(err.message);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleSave =  async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const payload = {
      status: meterStatus,
      code: statusCode,
      groupId: selectedGroupId,
      description: description,
      userId: "pratyusha",
    };

    try {
      const response = await fetch("/api/server4/AMI-0.0.1/MC/saveMeterStatusM", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Save failed");
      const result = await response.json();
      console.log("Save successful:", result);

      // Optionally redirect or show a message
      onCancel(); // For now we just cancel/close the form
    } catch (err) {
      console.error("Error saving meter status:", err.message);
    }
  };

  const isFormValid = selectedGroupId && meterStatus && statusCode;

  return (
    <Fragment>
      <Container fluid className="p-1 text-align-center">
        <Form className="m-1 ml-2">
          {/* Group Name Select */}
          <Row>
            <Col xs={6}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span>Group Name
                </Form.Label>
                <Form.Control
                  as="select"
                  value={selectedGroupId}
                  onChange={(e) => setSelectedGroupId(e.target.value)}
                >
                  <option value="">-- Select Group --</option>
                  {groupOptions.map((group, idx) => (
                    <option key={idx} value={group.id}>
                      {group.groupName}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
        

          {/* Meter Status */}
         
            <Col xs={6}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span>Meter Status
                </Form.Label>
                <Form.Control
                  type="text"
                  value={meterStatus}
                  onChange={(e) => setMeterStatus(e.target.value)}
                />
              </Form.Group>
            </Col>
       

          {/* Description */}
   
            <Col xs={6}>
              <Form.Group>
                <Form.Label>Description</Form.Label>
                <Form.Control
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Form.Group>
            </Col>
     

          {/* Meter Code */}
     
            <Col xs={6}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span>Meter Code
                </Form.Label>
                <Form.Control
                  type="text"
                  value={statusCode}
                  onChange={(e) => setStatusCode(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Action Buttons */}
          {(statusCode && meterStatus && selectedGroupId && !error) ? (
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

export default MeterStatusCreation;
