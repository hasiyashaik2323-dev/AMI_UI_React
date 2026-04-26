import { Fragment, useState, useEffect } from "react";
import { Form, Col, Button, Container, Row, Spinner, Alert } from "react-bootstrap";

const CreateMeterCategory = ({ onCancel }) => {
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [networkType, setNetworkType] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [accessToken, setAccessToken] = useState("");
  // URLs for token and save operations
  // Adjust these URLs based on your API structure
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const saveUrl = "/api/server2/AMI-0.0.1/MC/saveMeterCategoryM";

  const fetchAccessToken = async () => {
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

    if (!response.ok) {
      throw new Error("Authentication failed");
    }

    const json = await response.json();
    return json.access_token;
  };

  useEffect(() => {
    const initialize = async () => {
      try {
        const token = await fetchAccessToken();
        setAccessToken(token);
      } catch (err) {
        console.error("Token error:", err);
        setError(err.message || "Failed to fetch token");
      }
    };

    initialize();
  }, []);

  const handleSave =  async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if (!categoryName || !networkType) {
      alert("Category Name and Network Type are required.");
      return;
    }

    setLoading(true);
    setError(null);

    const payload = {
      catName: categoryName,
      description,
      networkType,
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
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save Meter Category");
      }

      alert("Meter Category created successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err);
      setError(err.message || "Failed to save Meter Category");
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
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Form className="m-1 ml-2">
          {/* Category Name */}
          <Row>
            <Col xs={10}>
              <Form.Group controlId="category-name-input">
                <Form.Label>
                  <span className="text-danger">*</span> Category Name
                </Form.Label>
                <Form.Control
                  type="text"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Description */}
          <Row>
            <Col xs={10}>
              <Form.Group controlId="description-input">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Network Type */}
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span> Network Type
                </Form.Label>
                <div>
                  <Form.Check
                    type="radio"
                    label="Substation"
                    name="network-type"
                    value="S"
                    checked={networkType === "S"}
                    onChange={(e) => setNetworkType(e.target.value)}
                  />
                  <Form.Check
                    type="radio"
                    label="Feeder"
                    name="network-type"
                    value="F"
                    checked={networkType === "F"}
                    onChange={(e) => setNetworkType(e.target.value)}
                  />
                  <Form.Check
                    type="radio"
                    label="DTR"
                    name="network-type"
                    value="D"
                    checked={networkType === "D"}
                    onChange={(e) => setNetworkType(e.target.value)}
                  />
                  <Form.Check
                    type="radio"
                    label="Consumer"
                    name="network-type"
                    value="C"
                    checked={networkType === "C"}
                    onChange={(e) => setNetworkType(e.target.value)}
                  />
                </div>
              </Form.Group>
            </Col>
          </Row>


          {categoryName && networkType && !error ? (
  <Row className="m-1">
   <Col className="d-flex gap-2" style={{ margin: "10px" }}>
      <button
        type="submit"
        className="submit-button"
        onClick={handleSave}
      >
        Save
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
) : (
  <Row className="m-1">
    <Col>
      <button
        type="button"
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

export default CreateMeterCategory;
