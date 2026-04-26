import { Fragment, useState, useEffect } from "react";
import { Form, Col, Container, Row, Spinner, Alert } from "react-bootstrap";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import "../../../CMDS/CMDS.css";
import { Input } from "antd";


/**
 * ConsumerCategoryUpdate Component
 * Allows updating of Consumer Category details (Category Type and Description).
 */
const ConsumerCategoryUpdate = ({ data, onCancel }) => {
  const [categoryType, setCategoryType] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const getCategoryUrl = `/api/server2/AMI-0.0.1/MC/getCategoryTypeMasterById?id=${data.Id}`;
  const updateCategoryUrl = "/api/server2/AMI-0.0.1/MC/updateCategoryTypeMaster";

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
   * Fetch Consumer Category details by ID
   */
  const fetchConsumerCategoryDetails = async (accessToken) => {
    const response = await fetch(getCategoryUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) throw new Error("Failed to fetch consumer category details");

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
        const details = await fetchConsumerCategoryDetails(accessToken);

        setCategoryType(details.categoryType || "");
        setDescription(details.description || "");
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
   * Update Consumer Category
   */
  const updateConsumerCategory = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const accessToken = await fetchAccessToken();

      const payload = {
        id: data.Id,
        categoryType,
        description,
        userId: "pratyusha", // Replace with actual user id
      };

      console.log("Update payload:", payload);

      const response = await fetch(updateCategoryUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update consumer category");
      }

      alert("Consumer Category updated successfully!");
      onCancel();
    } catch (err) {
      console.error("Update error:", err);
      setError(err.message || "Failed to update consumer category");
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
          <Alert variant="danger" onClose={() => setError(null)} dismissible>
            {error}
          </Alert>
        )}

        <Form className="m-1 ml-2" onSubmit={updateConsumerCategory}>
          {/* Category Type */}
         <Row>
  <Col xs={10} style={{ marginBottom: "10px" }}>
    <FloatingFormItem label="Category Type" value={categoryType}>
      <Input
        type="text"
        value={categoryType}
        onChange={(e) => setCategoryType(e.target.value)}
       
      />
    </FloatingFormItem>
  </Col>
</Row>

<Row>
  <Col xs={10} style={{ marginBottom: "10px" }}>
    <FloatingFormItem label="Description" value={description}>
      <Input
       // type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        
      />
    </FloatingFormItem>
  </Col>
</Row>


          {/* Buttons */}
          <Row className="m-1">
            <Col className="spaced-flex-start">
              <button size="md" className="submit-button" type="submit">
                Update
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

export default ConsumerCategoryUpdate;
