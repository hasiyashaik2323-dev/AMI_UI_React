import { Fragment, useEffect, useState } from "react";
import { Form, Col, Container, Row, Spinner, Alert } from "react-bootstrap";

const log = {
  info: console.log.bind(console, "[NetworkTypeUpdate]"),
  error: console.error.bind(console, "[NetworkTypeUpdate]"),
};

const NetworkTypeUpdate = ({ data, onCancel }) => {
  const [formData, setFormData] = useState({
    networkName: "",
    networkCode: "",
    ipMtrReq: false,
    opMtrReq: false,
    capcityApplicable: false,
    parentId: "",
  });

  const [parentOptions, setParentOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const getByIdUrl = `/api/server2/AMI-0.0.1/MC/getNetworkTypeMById?id=${data.id}`;
  const parentUrl = "/api/server2/AMI-0.0.1/MC/getAllNetworkTypeMDetails";
  const validateNameUrl = "/api/server2/AMI-0.0.1/MC/getNetworkTypeMByNetworkName";
  const validateCodeUrl = "/api/server2/AMI-0.0.1/MC/getNetworkTypeMByNetworkCode";
  const updateUrl = "/api/server2/AMI-0.0.1/MC/updateNetworkTypeM";

  const fetchAccessToken = async () => {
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

    if (!res.ok) throw new Error("Failed to authenticate");
    const json = await res.json();
    return json.access_token;
  };

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = await fetchAccessToken();

        // Load details by ID
        const res = await fetch(getByIdUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (!res.ok || !json) throw new Error("Failed to load network type");

       const details = json.data;
setFormData({
  networkName: details.networkName || "",
  networkCode: details.networkCode || "",
  ipMtrReq: details.ipMtrReq ?? false,
  opMtrReq: details.opMtrReq ?? false,
  capcityApplicable: details.capcityApplicable ?? false,
  parentId: details.parentId ?? "",
});


        // Load parent dropdown
        const res2 = await fetch(parentUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json2 = await res2.json();
        if (!res2.ok || !Array.isArray(json2.data))
          throw new Error("Failed to load parent options");

        setParentOptions(
          json2.data.map((p) => ({
            id: p.id,
            name: p.networkName,
          }))
        );

        log.info("Network type & parents loaded");
      } catch (err) {
        setError(err.message);
        log.error("Error loading:", err);
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [data.id]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    const newValue = type === "radio" ? value === "true" : value;

    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));
  };

  const validateField = async (field, value) => {
    try {
      const token = await fetchAccessToken();
      let url =
        field === "networkName"
          ? `${validateNameUrl}?networkName=${value}`
          : `${validateCodeUrl}?networkCode=${value}`;

      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();

      if (json && json.exists) {
        throw new Error(`${field} already exists`);
      }
    } catch (err) {
      setError(err.message);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!(await validateField("networkName", formData.networkName))) return;
      if (!(await validateField("networkCode", formData.networkCode))) return;

      const payload = {
        id:data.id,
        capcityApplicable: formData.capcityApplicable,
        ipMtrReq: formData.ipMtrReq,
        opMtrReq: formData.opMtrReq,
        networkCode: formData.networkCode,
        networkName: formData.networkName,
      //  networkTypeId: formData.parentId,
        parentId: formData.parentId,
        userId: "Admin", // Replace with current user ID
      };

      const token = await fetchAccessToken();
      const res = await fetch(updateUrl, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Update failed");

      alert("Network Type updated successfully!");
      onCancel();
    } catch (err) {
      setError(err.message);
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
      <Container fluid className="p-2">
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group controlId="parentId">
                <Form.Label>Parent</Form.Label>
                <Form.Control
                  as="select"
                  name="parentId"
                  value={formData.parentId}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select Parent --</option>
                  {parentOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group controlId="networkName">
                <Form.Label>
                  <span className="text-danger">*</span> Network Type
                </Form.Label>
                <Form.Control
                  type="text"
                  name="networkName"
                  value={formData.networkName}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="networkCode">
                <Form.Label>
                  <span className="text-danger">*</span> Network Type Code
                </Form.Label>
                <Form.Control
                  type="text"
                  name="networkCode"
                  value={formData.networkCode}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={4}>
              <Form.Label>Input Meter Required</Form.Label>
              <div>
                <Form.Check
                  inline
                  type="radio"
                  label="Yes"
                  name="ipMtrReq"
                  value="true"
                  checked={formData.ipMtrReq === true}
                  onChange={handleChange}
                />
                <Form.Check
                  inline
                  type="radio"
                  label="No"
                  name="ipMtrReq"
                  value="false"
                  checked={formData.ipMtrReq === false}
                  onChange={handleChange}
                />
              </div>
            </Col>

            <Col md={4}>
              <Form.Label>Output Meter Required</Form.Label>
              <div>
                <Form.Check
                  inline
                  type="radio"
                  label="Yes"
                  name="opMtrReq"
                  value="true"
                  checked={formData.opMtrReq === true}
                  onChange={handleChange}
                />
                <Form.Check
                  inline
                  type="radio"
                  label="No"
                  name="opMtrReq"
                  value="false"
                  checked={formData.opMtrReq === false}
                  onChange={handleChange}
                />
              </div>
            </Col>

            <Col md={4}>
              <Form.Label>Capacity Applicable</Form.Label>
              <div>
                <Form.Check
                  inline
                  type="radio"
                  label="Yes"
                  name="capcityApplicable"
                  value="true"
                  checked={formData.capcityApplicable === true}
                  onChange={handleChange}
                />
                <Form.Check
                  inline
                  type="radio"
                  label="No"
                  name="capcityApplicable"
                  value="false"
                  checked={formData.capcityApplicable === false}
                  onChange={handleChange}
                />
              </div>
            </Col>
          </Row>

          <Row className="mt-3">
            <Col className="d-flex gap-2">
              <button className="submit-button" type="submit">
                Update
              </button>
              <button className="cancel-button" onClick={onCancel}>
                Cancel
              </button>
            </Col>
          </Row>
        </Form>
      </Container>
    </Fragment>
  );
};

export default NetworkTypeUpdate;
