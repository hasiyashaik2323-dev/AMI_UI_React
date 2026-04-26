import { Fragment, useState, useEffect } from "react";
import { Form, Col, Button, Container, Row, Spinner, Alert } from "react-bootstrap";

/**
 * ✅ MeterStatusUpdate Component
 * Allows updating of Meter Status M details:
 * Group Name, Meter Status, Status Code, and Description.
 */
const MeterStatusUpdate = ({ data, onCancel }) => {
  const [groupOptions, setGroupOptions] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [meterStatus, setMeterStatus] = useState("");
  const [statusCode, setStatusCode] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API Endpoints
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const groupUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterStatusGroupDetails";
  const statusDetailsUrl = `/api/server2/AMI-0.0.1/MC/getMeterStatusMById?id=${data.id}`;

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
   * 📋 Fetch all available meter status groups.
   */
  const fetchGroups = async (token) => {
    console.log("📋 Fetching group options...");
    const response = await fetch(groupUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const json = await response.json();

    if (!response.ok || !json.data || !Array.isArray(json.data)) {
      console.error("❌ Invalid group data:", json);
      throw new Error("Failed to fetch groups");
    }

    const groups = json.data.map((g) => ({
      id: g.id,
      name: g.groupName,
    }));

    console.log("✅ Groups fetched:", groups);
    return groups;
  };

  /**
   * 🔍 Fetch existing meter status details by ID.
   */
  const fetchStatusDetails = async (token) => {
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
  };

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
        setGroupOptions(groups);

        const details = await fetchStatusDetails(token);
        setMeterStatus(details.status || "");
        setStatusCode(details.code || "");
        setDescription(details.description || "");

        // Match the group ID
        const matched = groups.find(
          (g) =>
            g.id?.toString().trim().toLowerCase() ===
            details.groupId?.toString().trim().toLowerCase()
        );

        if (matched) {
          console.log("✅ Matched group:", matched);
          setSelectedGroupId(matched.id);
        } else {
          console.warn("⚠️ No matching group found for ID:", details.groupId);
          setSelectedGroupId("");
        }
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
   * 💾 Update meter status details.
   */
  const updateStatus = async () => {
    if (!selectedGroupId || !meterStatus || !statusCode) {
      alert("Group Name, Meter Status, and Status Code are required.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = await fetchAccessToken();

      const payload = {
        id: data.id,
        status: meterStatus,
        code: statusCode,
        groupId: selectedGroupId,
        description: description,
        userId: "pratyusha",
      };

      console.log("📦 Update payload:", payload);

      const response = await fetch("/api/server2/AMI-0.0.1/MC/updateMeterStatusM", {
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

      console.log("✅ Meter Status updated successfully!");
      alert("Meter Status updated successfully!");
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
          {/* Group Name */}
          <Row>
            <Col xs={10}>
              <Form.Group controlId="group-select">
                <Form.Label>
                  <span className="text-danger">*</span> Group Name
                </Form.Label>
                <Form.Control
                  as="select"
                  value={selectedGroupId}
                  onChange={(e) => setSelectedGroupId(e.target.value)}
                >
                  <option value="">- Select -</option>
                  {groupOptions.length > 0 ? (
                    groupOptions.map((g, idx) => (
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

          {/* Meter Status */}
          <Row>
            <Col xs={10}>
              <Form.Group controlId="meter-status-input">
                <Form.Label>
                  <span className="text-danger">*</span> Meter Status
                </Form.Label>
                <Form.Control
                  type="text"
                  value={meterStatus}
                  onChange={(e) => setMeterStatus(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Status Code */}
          <Row>
            <Col xs={10}>
              <Form.Group controlId="status-code-input">
                <Form.Label>
                  <span className="text-danger">*</span> Status Code
                </Form.Label>
                <Form.Control
                  type="text"
                  value={statusCode}
                  onChange={(e) => setStatusCode(e.target.value)}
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
            <Col className="spaced-flex-start" >
              <button
                size="sm"
               className="submit-button"
                onClick={updateStatus}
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

export default MeterStatusUpdate;
