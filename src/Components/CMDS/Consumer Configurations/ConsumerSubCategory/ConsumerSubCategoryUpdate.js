import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert, Spinner} from "react-bootstrap";
import "../../../CMDS/CMDS.css";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import { Select } from "antd";
const UpdateConsumerSubCategory = ({ data, onCancel }) => {
  const [radioOption, setRadioOption] = useState("Sub_Categeory");
  const [categoryTypes, setCategoryTypes] = useState([]);
  const [parentCategories, setParentCategories] = useState([]);

  const [selectedCategoryTypeId, setSelectedCategoryTypeId] = useState("");
  const [selectedParentCategoryId, setSelectedParentCategoryId] = useState("");

  const [categoryName, setCategoryName] = useState("");
  const [categoryCode, setCategoryCode] = useState("");
  const [govVip, setGovVip] = useState({ Government: false, VIP: false });

  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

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
    }
  };

  // 2. Fetch Category Types
  const fetchCategoryTypes = async () => {
    try {
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/getAllCategoryTypeMasterDetails",
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!response.ok) throw new Error("Failed to fetch category types");
      const result = await response.json();
      setCategoryTypes(result.data || []);
    } catch (err) {
      console.error("Fetch category types error:", err.message);
      setError("Failed to load Category Types");
    }
  };

  // 3. Fetch Parent Categories
  const fetchParentCategories = async () => {
    try {
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/getCategoryMasterExceptSUBCategory",
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!response.ok) throw new Error("Failed to fetch parent categories");
      const result = await response.json();
      setParentCategories(result.data || []);
    } catch (err) {
      console.error("Fetch parent categories error:", err.message);
      setError("Failed to load Parent Categories");
    }
  };


  
  // 4. Fetch Category by Id
const fetchCategoryById = async () => {
  try {
    const response = await fetch(
      `/api/server2/AMI-0.0.1/MC/getCategoryMasterByIdHash?id=${data.Id}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (!response.ok) throw new Error("Failed to fetch category");
    const result = await response.json();

    if (Array.isArray(result.data) && result.data.length > 0) {
      const category = result.data[0]; // ✅ pick the first object
      setCategoryName(category.name || "");
      setCategoryCode(category.code || ""); 
      setRadioOption(category.radio || "Sub_Categeory");
      setSelectedCategoryTypeId(category.categoryType || "");
      setSelectedParentCategoryId(category.parentCategory || "");
      

      setGovVip({
        Government: category.checkBox?.includes("Government") || false,
        VIP: category.checkBox?.includes("VIP") || false,
      });

      console.log("Mapped category details:", category);
    }
  } catch (err) {
    console.error("Fetch category error:", err.message);
    setError("Failed to load category details");
  } finally {
    setInitialLoading(false);
  }
};


  useEffect(() => {
    fetchAccessToken();
  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchCategoryTypes();
      fetchParentCategories();
      fetchCategoryById();
    }
  }, [accessToken]);

  // Save (Update) handler
  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
     id: data.Id, // include ID for update
      categoryTypeId: selectedCategoryTypeId,
      code: categoryCode,
      name: categoryName,
      userId: "pratyusha", // Replace with current user
      parentCategory:
        radioOption === "Parent_Categeory" ? selectedParentCategoryId : "",
      radio: radioOption,
      checkBox: Object.keys(govVip)
        .filter((key) => govVip[key])
        .join(","),
    };

    console.log("Updating payload:", payload);

    try {
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/updateCategoryMaster",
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
      alert("Consumer Sub Category updated successfully!");
      onCancel();
    } catch (err) {
      console.error("Update error:", err.message);
      setError("Failed to update Consumer Sub Category");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <Container className="p-3 text-center">
        <Spinner animation="border" />
        <p>Loading category...</p>
      </Container>
    );
  }

  return (
    <Fragment>
      <Container fluid className="p-1">
        {error && (
          <Alert variant="danger" onClose={() => setError("")} dismissible>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleUpdate} className="m-1 ml-2">
          {/* Radio Buttons */}
          <Row>
            <Col>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span> Select Type
                </Form.Label>
                <div>
                  <Form.Check
                    inline
                    type="radio"
                    label="Sub Category"
                    name="categoryOption"
                    checked={radioOption === "Sub_Categeory"}
                    onChange={() => setRadioOption("Sub_Category")}
                  />
                  <Form.Check
                    inline
                    type="radio"
                    label="Parent Categeory"
                    name="categoryOption"
                    checked={radioOption === "Parent_Categeory"}
                    onChange={() => setRadioOption("Parent_Categeory")}
                  />
                </div>
              </Form.Group>
            </Col>
          </Row>

          {/* Category Type Select */}
          <Row>
              <Col xs={10}>
                <FloatingFormItem
                  label={
                    <>
                      <span className="text-danger">*</span> Category Type
                    </>
                  }
                  value={selectedCategoryTypeId}
                >
                  <Select
                    allowClear
                    value={selectedCategoryTypeId}
                    onChange={(value) => setSelectedCategoryTypeId(value)}
                    style={{ width: "100%" }}
                    placeholder="-- Select Category Type --"
                  >
                    {categoryTypes.map((type) => (
                      <Select.Option key={type.id} value={type.id}>
                        {type.categoryType}
                      </Select.Option>
                    ))}
                  </Select>
                </FloatingFormItem>
              </Col>
            </Row>


          {/* Sub Category fields */}
          {radioOption === "Sub_Categeory" && (
            <>
              <Row>
                <Col xs={10}>
                  <Form.Group>
                    <Form.Label>
                      <span className="text-danger">*</span> Category Name
                    </Form.Label>
                    <Form.Control
                      type="text"
                      value={categoryName}
                      onChange={(e) => setCategoryName(e.target.value)}
                      placeholder="Enter Category Name"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col xs={10}>
                  <Form.Group>
                    <Form.Label>Category Code</Form.Label>
                    <Form.Control
                      type="text"
                      value={categoryCode}
                      onChange={(e) => setCategoryCode(e.target.value)}
                      placeholder="Enter Category Code"
                    />
                  </Form.Group>
                </Col>
              </Row>
            </>
          )}

          {/* Parent Category select */}
          {radioOption === "Parent_Categeory" && (
            <>
              <Row>
                  <Col xs={10}>
                    <FloatingFormItem
                      label={
                        <>
                          <span className="text-danger">*</span> Sub Category Type
                        </>
                      }
                      value={selectedParentCategoryId}
                    >
                      <Select
                        allowClear
                        value={selectedParentCategoryId}
                        onChange={(value) => setSelectedParentCategoryId(value)}
                        style={{ width: "100%" }}
                        placeholder="-- Select Sub Category Type --"
                      >
                        {parentCategories.map((cat) => (
                          <Select.Option key={cat.id} value={cat.id}>
                            {cat.code}
                          </Select.Option>
                        ))}
                      </Select>
                    </FloatingFormItem>
                  </Col>
                </Row>


              {/* Checkboxes */}
              <Row>
                <Col xs={10}>
                  <Form.Group>
                    <div>
                      <Form.Check
                        inline
                        type="checkbox"
                        label="Government"
                        checked={govVip.Government}
                        onChange={(e) =>
                          setGovVip({
                            ...govVip,
                            Government: e.target.checked,
                          })
                        }
                      />
                      <Form.Check
                        inline
                        type="checkbox"
                        label="VIP"
                        checked={govVip.VIP}
                        onChange={(e) =>
                          setGovVip({ ...govVip, VIP: e.target.checked })
                        }
                      />
                    </div>
                  </Form.Group>
                </Col>
              </Row>
            </>
          )}

          {/* Buttons */}
          <Row className="m-2">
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

export default UpdateConsumerSubCategory;
