import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert } from "react-bootstrap";

/**
 * CreateMeterStatusGroup Component
 * Allows creation of a new Meter Status Group.
 */
const CreateMeterStatusGroup = ({ onCancel }) => {
  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [groupNameExists, setGroupNameExists] = useState(false);
  const [loading, setLoading] = useState(false);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const saveUrl = "/api/server2/AMI-0.0.1/MC/saveMeterStatusGroup";
  const checkUrl = "/api/server2/AMI-0.0.1/MC/getMeterStatusGroupByGroupName";

  useEffect(() => {
    const fetchAccessToken = async () => {
      try {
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

        if (!res.ok) throw new Error("Authentication failed");

        const token = await res.json();
        setAccessToken(token.access_token);
      } catch (err) {
        console.error("Token error:", err);
        setError("Authentication failed.");
      }
    };

    fetchAccessToken();
  }, []);

  const checkGroupNameExists = async () => {
  try {
    const res = await fetch(`${checkUrl}?groupName=${encodeURIComponent(groupName)}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const result = await res.json();
    return result?.data != null;
  } catch (err) {
    console.error("Validation error:", err);
    return false;
  }
};


  const handleSave =  async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
  e.preventDefault();

  const exists = await checkGroupNameExists();
  if (exists) {
    alert("Group Name already exists!");
    setGroupName(""); // clear field
    return;
  }

  const payload = {
    groupName,
    description,
    userId: "pratyusha",
  };

  try {
    const response = await fetch(saveUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.message || "Failed to save");
    }

    alert("Meter Status Group created successfully!");
    onCancel();
  } catch (err) {
    console.error("Save failed:", err);
    setError(err.message || "Save failed.");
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
        {groupNameExists && (
          <Alert variant="warning" onClose={() => setGroupNameExists(false)} dismissible>
            Group Name already exists. Please choose another.
          </Alert>
        )}

        <Form className="m-1 ml-2" onSubmit={handleSave}>
          <Row>
            {/* Group Name */}
            <Col xs={6}>
              <Form.Group controlId="group-name-input">
                <Form.Label>
                  <span className="text-danger">*</span> Group Name
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Group Name"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  required
                />
              </Form.Group>
            </Col>

            {/* Description */}
            <Col xs={6}>
              <Form.Group controlId="description-input">
                <Form.Label>
                   Description
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

         

          {(groupName && !error) ? (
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

export default CreateMeterStatusGroup;
