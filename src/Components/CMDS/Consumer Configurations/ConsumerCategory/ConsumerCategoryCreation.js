import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert } from "react-bootstrap";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";

const CreateConsumerCategory = ({ onCancel }) => {
  const [categoryType, setCategoryType] = useState("");
  const [description, setDescription] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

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

  const checkCategoryExists = async () => {
    try {
      if (!categoryType) return;

      const checkResponse = await fetch(
        `/api/server2/AMI-0.0.1/MC/getCategoryTypeMasterByCategoryType?categoryType=${categoryType}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!checkResponse.ok) {
        console.error("Validation check failed");
        return;
      }

      const result = await checkResponse.json();

      if (result.data) {
        setError(`Category Type "${categoryType}" already exists!`);
        setCategoryType("");
      } else {
        setError("");
      }
    } catch (err) {
      console.error("Validation error:", err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      categoryType: categoryType,
      description: description,
      userId: "pratyusha", // replace with dynamic logged-in user
    };

    try {
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/saveCategoryTypeMaster",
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
      alert("Consumer Category saved successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err.message);
      setError("Failed to save Consumer Category");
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
  <Col xs={6} style={{ marginBottom: "10px" ,marginTop:"10px"}}>
    <FloatingFormItem
      label={
        <>
          <span className="text-danger">*</span> Category Type
        </>
      }
      value={categoryType}
      
    >
      <input
        type="text"
        value={categoryType}
        onChange={(e) => setCategoryType(e.target.value)}
        onBlur={checkCategoryExists}
       // placeholder="Enter Category Type"
        style={{
          width: "100%",
          padding: "6px",
          borderRadius: "4px",
          border: "1px solid #d9d9d9",
        }}
      />
    </FloatingFormItem>
  </Col>

  <Col xs={6} style={{ marginBottom: "10px",marginTop:"10px" }}>
    <FloatingFormItem label="Description" value={description}>
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
       // placeholder="Enter Description"
        style={{
          width: "100%",
          padding: "6px",
          borderRadius: "4px",
          border: "1px solid #d9d9d9",
        }}
      />
    </FloatingFormItem>
  </Col>
</Row>


          {categoryType && !error ? (
            <Row className="m-1">
              <Col className="d-flex gap-2" style={{ margin: "10px" }}>
                <button className="submit-button" onClick={handleSave}>
                  Save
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

export default CreateConsumerCategory;
