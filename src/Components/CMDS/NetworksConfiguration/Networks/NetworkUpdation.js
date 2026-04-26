import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert } from "react-bootstrap";
import "../../../CMDS/CMDS.css";

const UpdateNetwork = ({ data, onCancel }) => {
  const [networkType, setNetworkType] = useState("");
  const [officeName, setOfficeName] = useState("");
  const [networkCode, setNetworkCode] = useState("");
  const [networkName, setNetworkName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [parentName, setParentName] = useState("");

  const [meterNumber, setMeterNumber] = useState("");
  const [existingMeterNumber, setExistingMeterNumber] = useState("");
  const [meterOptions, setMeterOptions] = useState([]);

  const [administrativeId, setAdministrativeId] = useState("");
  const [networkTypeM, setNetworkTypeM] = useState("");
  const [parentId, setParentId] = useState("");
  const [meterCategoryType, setMeterCategoryType] = useState("");

  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  // ✅ Fetch Token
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
      setError("Authentication failed");
    }
  };

  // ✅ Fetch network details
  const fetchNetworkDetails = async () => {
  try {
    const res = await fetch(
      `/api/server2/AMI-0.0.1/MC/getNetworkMeterDetailsById?id=${data.Id}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const json = await res.json();
    console.log("API Response:", json);

    if (json.status && json.data) {
      const d = Array.isArray(json.data) ? json.data[0] : json.data;
      console.log("Parsed data:", d);

      setNetworkType(d.networktypeName || "");
      setOfficeName(d.officeName || "");
      setNetworkCode(d.networkCode || "");
      setNetworkName(d.networkName || "");
      setCapacity(d.capacity || "");
      setParentName(d.parentName || "");
      setMeterNumber(d.meterNumber || "");
      setExistingMeterNumber(d.meterNumber || "");
      setAdministrativeId(d.administrativeId || "");
      setNetworkTypeM(d.networktype || "");
      setParentId(d.parentId || "");
    }
  } catch (err) {
    setError("Failed to load network details");
  }
};


  // ✅ Fetch available meters
  const fetchAvailableMeters = async (categoryType) => {
    try {
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/getNetworkMetersByMeterAvailabityAndCategoryType?meterAvailable=true&categoryType=${categoryType}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const json = await res.json();
      if (json.status && json.data) {
        setMeterOptions(json.data); // expected: [{id, meterNumber}, ...]
      }
    } catch (err) {
      setError("Failed to load meter list");
    }
  };

  // ✅ Update Network
  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");

    if (!networkCode || !networkName) {
      setError("Network Name and Code are required.");
      return;
    }

    const payload = {
      id: data.Id,
      administrativeId,
      capacity,
      isAssigned: "A",
      meterId: meterNumber || null, // ✅ send selected meter
      networkCode,
      networkName,
      networkTypeM,
      parentId,
      userId: "pratyusha",
    };

    try {
      setLoading(true);
      const res = await fetch("/api/server2/AMI-0.0.1/MC/updateNetworkHierarchy", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Update failed");
      await res.json();
      alert("Network updated successfully!");
      onCancel();
    } catch (err) {
      setError("Failed to update network");
    } finally {
      setLoading(false);
    }
  };

  // ✅ useEffects
  useEffect(() => {
    fetchAccessToken();
  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchNetworkDetails();
    }
  }, [accessToken]);

  useEffect(() => {
    if (accessToken && meterCategoryType) {
      fetchAvailableMeters(meterCategoryType);
    }
  }, [accessToken, meterCategoryType]);

  return (
    <Fragment>
      <Container fluid className="p-2">
        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleUpdate}>
          <Row>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Network Type</Form.Label>
                <Form.Control type="text" value={networkType} readOnly />
              </Form.Group>
            </Col>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Office Name</Form.Label>
                <Form.Control type="text" value={officeName} readOnly />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Network Name *</Form.Label>
                <Form.Control type="text" value={networkName} readOnly />
              </Form.Group>
            </Col>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Network Code *</Form.Label>
                <Form.Control type="text" value={networkCode} readOnly />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Parent Network</Form.Label>
                <Form.Control type="text" value={parentName} readOnly />
              </Form.Group>
            </Col>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Capacity</Form.Label>
                <Form.Control
                  type="number"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Meter No</Form.Label>
                <Form.Select
                  value={meterNumber}
                  onChange={(e) => setMeterNumber(e.target.value)}
                >
                  <option value="">-- Select Meter --</option>
                  {meterOptions.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.meterNumber}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Existing Meter Number</Form.Label>
                <Form.Control type="text" value={existingMeterNumber} readOnly />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mt-3">
            <Col className="d-flex gap-2">
              <button type="submit" className="submit-button" disabled={loading}>
                {loading ? "Updating..." : "Update"}
              </button>
              <button type="button" className="cancel-button" onClick={onCancel}>
                Cancel
              </button>
            </Col>
          </Row>
        </Form>
      </Container>
    </Fragment>
  );
};

export default UpdateNetwork;
