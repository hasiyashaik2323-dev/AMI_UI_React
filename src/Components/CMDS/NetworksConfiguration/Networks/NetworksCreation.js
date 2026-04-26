import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert, Spinner } from "react-bootstrap";
import OfficeComponent from "../../Office";

const CreateNetwork = ({ onCancel }) => {
  const [networkTypes, setNetworkTypes] = useState([]);
  const [selectedNetworkType, setSelectedNetworkType] = useState("");
  const [parentNetworks, setParentNetworks] = useState([]);
  const [selectedParent, setSelectedParent] = useState("");
  const [parentName, setParentName] = useState(""); // ✅ parent network name
  const [meters, setMeters] = useState([]);
  const [selectedMeter, setSelectedMeter] = useState("");

  // Autofill fields
  const [networkCode, setNetworkCode] = useState("");
  const [networkName, setNetworkName] = useState("");
  const [capacity, setCapacity] = useState("");

  const [selectedOffice, setSelectedOffice] = useState("");

  // ✅ New fields for user input
  const [newNetworkCode, setNewNetworkCode] = useState("");
  const [newNetworkName, setNewNetworkName] = useState("");

  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";


   const handleOfficeSelect = (officeValue) => {
           setSelectedOffice(officeValue); // Store in parent
    };


  // ✅ Fetch Token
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
      if (!res.ok) throw new Error("Auth failed");
      const data = await res.json();
      setAccessToken(data.access_token);
    } catch (err) {
      setError("Authentication failed");
    }
  };

  // ✅ Fetch Network Types
  const fetchNetworkTypes = async () => {
    try {
      const res = await fetch(
        "/api/server2/AMI-0.0.1/MC/getAllNetworkTypeMDetails",
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const json = await res.json();
      setNetworkTypes(json.data || []);
    } catch {
      setError("Failed to load network types");
    }
  };

  // ✅ Fetch Parent Networks
  const fetchParentNetworks = async (id) => {
    try {
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/getNetworkHierarchyParentIdByNetworkTypeMId?networkTypeMId=${id}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const json = await res.json();
      setParentNetworks(json.data || []);
    } catch {
      setError("Failed to load parent networks");
    }
  };

  // ✅ Fetch Meters
  const fetchMeters = async () => {
    try {
      const res = await fetch(
        "/api/server2/AMI-0.0.1/MC/findByCategoryTypeAndMtrAvailableNotIn?categoryType=S&meterAvailable=A",
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const json = await res.json();
      setMeters(json.data || []);
    } catch {
      setError("Failed to load meters");
    }
  };

  // ✅ Handle Network Type selection
  const handleNetworkTypeChange = (id) => {
    const selected = networkTypes.find((nt) => nt.id === id);
    setSelectedNetworkType(id);
    setNetworkCode(selected?.networkCode || "");
    setNetworkName(selected?.networkName || "");
    setCapacity(selected?.capcityApplicable ? "" : "N/A");

    if (selected?.networkName !== "SUBSTATION") {
      fetchParentNetworks(id);
    } else {
      setParentNetworks([]);
      setSelectedParent("");
      setParentName("");
    }
  };

  // ✅ Handle Parent selection (store name separately)
  const handleParentChange = (id) => {
    setSelectedParent(id);
    const selected = parentNetworks.find((pn) => pn.id === id);
    setParentName(selected?.networkName || "");
  };

  // ✅ Save Handler
  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    // Validate name uniqueness
    const validate = await fetch(
      `/api/server2/AMI-0.0.1/MC/getNetworkHierarchyByNetworkName?networkName=${newNetworkName}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const validateJson = await validate.json();
    if (validateJson?.id) {
      setError("Network name already exists");
      return;
    }

    const payload = {
  administrativeId: selectedOffice,  // from OfficeComponent if SUBSTATION
  capacity,
  isAssigned: "A",
  meterId: selectedMeter || "",
  networkCode: newNetworkCode,
  networkName: newNetworkName,
  networkTypeM: selectedNetworkType,
  parentId:selectedParent,
  userId: "pratyusha",
};


    try {
      setLoading(true);
      const res = await fetch("/api/server2/AMI-0.0.1/MC/saveNetworkHierarchy", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Save failed");
      alert("Network saved successfully!");
      onCancel();
    } catch {
      setError("Failed to save network");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccessToken();
  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchNetworkTypes();
      fetchMeters();
    }
  }, [accessToken]);

  return (
    <Fragment>
      <Container fluid className="p-1">
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSave}>
          <Row>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Network Type</Form.Label>
                <Form.Select
                  value={selectedNetworkType}
                  onChange={(e) => handleNetworkTypeChange(e.target.value)}
                >
                  <option value="">-- Select --</option>
                  {networkTypes.map((nt) => (
                    <option key={nt.id} value={nt.id}>
                      {nt.networkName}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

                  {networkTypes.find((nt) => nt.id === selectedNetworkType)?.networkName ===
        "SUBSTATION" && (
        <Row className="mt-3">
          <Col xs={12}>
            <OfficeComponent onOfficeSelect={handleOfficeSelect} />
          </Col>
        </Row>
      )}

            <Col xs={4}>
              <Form.Group>
                <Form.Label>Parent Network (Code)</Form.Label>
                <Form.Select
                  value={selectedParent}
                  disabled={
                    networkTypes.find((nt) => nt.id === selectedNetworkType)
                      ?.networkName === "SUBSTATION"
                  }
                  onChange={(e) => handleParentChange(e.target.value)}
                >
                  <option value="">-- Select --</option>
                  {parentNetworks.map((pn) => (
                    <option key={pn.Id} value={pn.Id}>
                      {pn.NetworkCode} {/* ✅ show code */}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={4}>
              <Form.Group>
                <Form.Label>Meter Number</Form.Label>
                <Form.Select
                  value={selectedMeter}
                  onChange={(e) => setSelectedMeter(e.target.value)}
                >
                  <option value="">-- Select --</option>
                  {meters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.mtrNumber}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          {/* Parent Name (readonly) */}
          {selectedParent && (
            <Row className="mt-3">
              <Col xs={4}>
                <Form.Group>
                  <Form.Label>Parent Network Name</Form.Label>
                  <Form.Control value={parentName} readOnly />
                </Form.Group>
              </Col>
            </Row>
          )}

          {/* New Inputs */}
          <Row className="mt-3">
            <Col xs={4}>
              <Form.Group>
                <Form.Label>New Network Code</Form.Label>
                <Form.Control
                  value={newNetworkCode}
                  onChange={(e) => setNewNetworkCode(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>New Network Name</Form.Label>
                <Form.Control
                  value={newNetworkName}
                  onChange={(e) => setNewNetworkName(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>Capacity</Form.Label>
                <Form.Control
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                 // readOnly={capacity === "N/A"}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Buttons */}
          <Row className="mt-3">
            <Col className="d-flex gap-2">
              <button type="submit" className="submit-button" disabled={loading}>
                {loading ? <Spinner size="sm" /> : "Save"}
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

export default CreateNetwork;
