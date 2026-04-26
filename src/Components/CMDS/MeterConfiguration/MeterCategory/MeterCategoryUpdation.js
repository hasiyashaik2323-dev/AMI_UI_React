import { Fragment, useState, useEffect } from "react";
import { Form, Col, Button, Container, Row, Spinner, Alert } from "react-bootstrap";

/**
 * ✅ CategoryUpdate Component
 * Allows updating of Category details:
 * - Category Name
 * - Description
 * - Network Type (Substation, Feeder, DTR, Consumer)
 */
const MeterCategoryUpdate = ({ data, onCancel }) => {
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [networkType, setNetworkType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API Endpoints
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const detailsUrl = `/api/server2/AMI-0.0.1/MC/getMeterCategoryMById?id=${data.id}`;

  /**
   * 🔑 Fetch OAuth token for API calls.
   */
  const fetchAccessToken = async () => {
    console.log("🔑 Fetching access token...");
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
      console.error("❌ Failed to authenticate");
      throw new Error("Failed to authenticate");
    }

    const json = await response.json();
    console.log("✅ Access token:", json.access_token);
    return json.access_token;
  };

  /**
   * 🔍 Fetch existing category details by ID.
   */
  const fetchCategoryDetails = async (token) => {
    console.log(`🔍 Fetching category details for ID: ${data.id}...`);
    const response = await fetch(detailsUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      console.error("❌ Failed to fetch category details");
      throw new Error("Failed to fetch category details");
    }

    const json = await response.json();
    console.log("✅ Category details fetched:", json.data);
    return json.data;
  };

  /**
   * 🔄 Initialize: fetch token and category details.
   */
  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = await fetchAccessToken();
        const details = await fetchCategoryDetails(token);

        setCategoryName(details.catName || "");
        setDescription(details.description || "");
        setNetworkType(details.networkType || "");
      } catch (err) {
        console.error("❌ Initialization error:", err);
        setError(err.message || "Initialization failed");
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [data.id]);

  /**
   * 💾 Update category details.
   */
  const updateCategory = async () => {
    if (!categoryName || !networkType) {
      alert("Category Name and Type are required.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = await fetchAccessToken();

      const payload = {
        id: data.id,
        catName: categoryName,
        description: description,
        networkType: networkType,
        userId: "pratyusha",
      };

      console.log("📦 Update payload:", payload);

      const response = await fetch("/api/server2/AMI-0.0.1/MC/updateMeterCategoryM", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("❌ Update failed:", errorData);
        throw new Error(errorData.message || "Failed to update category");
      }

      console.log("✅ Category updated successfully!");
      alert("Category updated successfully!");
      onCancel();
    } catch (err) {
      console.error("❌ Update error:", err);
      setError(err.message || "Update failed");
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

          {/* Network Type Radio Buttons */}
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

          {/* Action buttons */}
          <Row className="m-1">
            <Col className="spaced-flex-start" >
              <button
                size="sm"
                className="submit-button"
                onClick={updateCategory}
              >
                Update
              </button>
              <button
                size="sm"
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

export default MeterCategoryUpdate;
