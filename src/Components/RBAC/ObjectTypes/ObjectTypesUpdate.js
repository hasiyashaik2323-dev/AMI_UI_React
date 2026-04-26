import { Fragment, useState, useEffect, useCallback } from "react";
import { Form, Col, Button, Container, Row, Spinner, Alert } from "react-bootstrap";
 
/**
 * ✅ ObjectTypesUpdate Component
 * Allows updating of Meter Status M details:
 * Group Name, Meter Status, Status Code, and Description.
 */
const ObjectTypesUpdate = ({ data = {}, onCancel = () => {} }) => {
  const [parentOptions, setParentOptions] = useState([]);
  const [ParentTypeId, setSelectedParentTypeId] = useState("");
  const [objectType, setObjectType] = useState("");
  const [parentName, setParentName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
 
  const tokenUrl = "/api/server7/RBAC-0.0.1/oauth/token";
  const groupUrl = "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectTypeMMDetails";
  const statusDetailsUrl = `/api/server7/RBAC-0.0.1/RBAC/getRbacObjectTypeDetailsById?id=${data.id}`;
 
  /**
   * 🔑 Fetch OAuth token for API calls.
   */
  const fetchAccessToken = useCallback(async () => {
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
  }, []);
 
  /**
   * 📋 Fetch all available meter status groups.
   */
  const fetchGroups = useCallback(async (token) => {
    console.log("📋 Fetching group options...");
    const response = await fetch(groupUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });
 
    const json = await response.json();
 
    if (!response.ok || !json.data || !Array.isArray(json.data)) {
      console.error("❌ Invalid group data:", json);
      throw new Error("Failed to fetch groups");
    }
 
    console.log("✅ Group API Raw Data:", json.data);
const groups = (json.data || []).map((g) => ({
  id: g.id,
  name: g.objectNames || g.objectTypeId || g.parentName || `ID-${g.id}`,
}));
    console.log("✅ Groups fetched:", groups);
    return groups;
  }, []);
 
  /**
   * 🔍 Fetch existing meter status details by ID.
   */
  const fetchStatusDetails = useCallback(async (token) => {
    console.log(`🔍 Fetching status details for ID: ${data.id}...`);
    const response = await fetch(statusDetailsUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });
 
    if (!response.ok) {
      console.error("❌ Failed to fetch status details");
      throw new Error("Failed to fetch status details");
    }
 
    const json = await response.json();
    console.log("✅ Status details fetched:", json.data);
    return json.data;
  }, [data.id, statusDetailsUrl]);
 
  /**
   * 🔄 Initialize: fetch token, groups, and status details.
   */
  useEffect(() => {
    const initialize = async () => {
  try {
    setLoading(true);
    setError(null);
 
    const token = await fetchAccessToken();
    const groups = await fetchGroups(token);
    setParentOptions(groups);
 
    const details = await fetchStatusDetails(token);
 
    if (!details) {
      console.warn("⚠️ No details returned for ID:", data.id);
      setError(`No valid details returned for ID: ${data.id}`);
      setLoading(false);
      return;
    }
 
    setObjectType(details.objectType || "");
    setParentName(details.parentTypeId || "");
    setDescription(details.description || "");
 
    // Match the group ID
    const matched = groups.find(
      (g) =>
        g.id?.toString().trim().toLowerCase() ===
        details.parentTypeId?.toString().trim().toLowerCase()
    );
 
    if (matched) {
      console.log("✅ Matched group:", matched);
      setSelectedParentTypeId(matched.id);
    } else {
      console.warn("⚠️ No matching group found for ID:", details.parentTypeId);
      setSelectedParentTypeId("");
    }
  } catch (err) {
    console.error("❌ Initialization error:", err);
    setError(err.message || "Initialization failed");
  } finally {
    setLoading(false);
  }
};
 
  initialize();
  }, [data.id, fetchAccessToken, fetchGroups, fetchStatusDetails]); // ✅ fixed dependencies
 
  /**
   * 💾 Update meter status details.
   */
  const updateStatus = async () => {
    if (!ParentTypeId || !objectType || !parentName) {
      alert("Parent Name and Object Type are required.");
      return;
    }
 
    setLoading(true);
    setError(null);
 
    try {
      const token = await fetchAccessToken();
 
      const payload = {
        id: data.id,
        objectType: objectType,
        parentTypeId:ParentTypeId,
        description: description,
        userId: "pratyusha",
        status: "ACTIVE",
        createdBy: "Admin",

      };
 
      console.log("📦 Update payload:", payload);
 
      const response = await fetch("/api/server7/RBAC-0.0.1/RBAC/updateDataPassingMM", {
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
        throw new Error(errorData.message || "Failed to update status");
      }
 
      console.log("✅ Object Types updated successfully!");
     //alert("Object Types updated successfully!");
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
          {/* Parent Dropdown */}
          <Row>
            <Col xs={10}>
              <Form.Group controlId="group-select">
                <Form.Label>
                  <span className="text-danger">*</span> Parent Name
                </Form.Label>
                <Form.Control
                  as="select"
                  value={ParentTypeId}
                  onChange={(e) => setSelectedParentTypeId(e.target.value)}
                >
                  <option value="">- Select -</option>
                  {parentOptions.length > 0 ? (
                    parentOptions.map((g, idx) => (
                      <option key={idx} value={g.id}>
                        {g.name}
                      </option>
                    ))
                  ) : (
                    <option disabled>No groups found</option>
                  )}
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>
 
          {/* Object Type */}
          <Row>
            <Col xs={10}>
              <Form.Group controlId="Object-Type-input">
                <Form.Label>
                  <span className="text-danger">*</span> Object Type
                </Form.Label>
                <Form.Control
                  type="text"
                  value={objectType}
                  onChange={(e) => setObjectType(e.target.value)}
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
 
          {/* Action buttons */}
          <Row className="m-1">
            <Col className="spaced-flex-start">
              <button size="sm" className="submit-button" onClick={updateStatus}>
                Update
              </button>
              <button size="sm" className="cancel-button" onClick={onCancel}>
                Cancel
              </button>
            </Col>
          </Row>
        </Form>
      </Container>
    </Fragment>
  );
};
 
export default ObjectTypesUpdate;
 
 