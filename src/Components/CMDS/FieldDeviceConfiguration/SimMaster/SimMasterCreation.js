import { Fragment, useEffect, useState, useRef } from "react";
import { Container, Form, Row, Col, Alert, Spinner } from "react-bootstrap";
import "../../../CMDS/CMDS.css";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";


const CreateSimMaster = ({ onCancel }) => {
  const [simNumber, setSimNumber] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [ipAddress, setIpAddress] = useState("");
  const [simType, setSimType] = useState("");
  const [telecomOperator, setTelecomOperator] = useState("");
  const [operatorOptions, setOperatorOptions] = useState([]);

  // ✅ Radio states
  const [ipAddType, setIpAddType] = useState("1"); // Static default
  const [ipAddressType, setIpAddressType] = useState("IPv6"); // default IPv6
  const [dataCallEnabled, setDataCallEnabled] = useState("NO"); // default NO

  // ✅ IP address parts
  const [ipv4Parts, setIpv4Parts] = useState(["", "", "", ""]);
  const [ipv6Parts, setIpv6Parts] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  // Refs for auto focus
  const ipv4Refs = useRef([]);
  const ipv6Refs = useRef([]);

  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  // ✅ Handle IP change with validation + auto-jump
  const handleIpChange = (index, value, version) => {
    if (version === "IPv4") {
      if (!/^\d*$/.test(value)) return;
      if (value.length > 3) return;

      const updated = [...ipv4Parts];
      updated[index] = value;
      setIpv4Parts(updated);
      setIpAddress(updated.join("."));

      if (value.length === 3 && index < 3) {
        ipv4Refs.current[index + 1]?.focus();
      }
    } else {
      if (!/^[0-9a-fA-F]*$/.test(value)) return;
      if (value.length > 4) return;

      const updated = [...ipv6Parts];
      updated[index] = value;
      setIpv6Parts(updated);
      setIpAddress(updated.join(":"));

      if (value.length === 4 && index < 7) {
        ipv6Refs.current[index + 1]?.focus();
      }
    }
  };

  // ✅ Fetch Access Token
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

  // ✅ Fetch Operators
  const fetchOperators = async () => {
    try {
      const res = await fetch(
        "/api/server2/AMI-0.0.1/MC/getAllServiceproviderMDetails",
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!res.ok) throw new Error("Failed to fetch operators");
      const json = await res.json();
      setOperatorOptions(json.data || []);
    } catch (err) {
      console.error("Fetch operator error:", err.message);
      setError("Failed to load operators");
    }
  };

  // ✅ Save SIM Master
  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!simNumber || !mobileNo || !simType || !telecomOperator) {
      setError("All fields are required.");
      return;
    }

    // Validate IP
    if (ipAddressType === "IPv4") {
      if (ipv4Parts.some((p) => p === "")) {
        setError("Please complete all IPv4 fields.");
        return;
      }
      if (ipv4Parts.some((p) => parseInt(p, 10) < 0 || parseInt(p, 10) > 255)) {
        setError("IPv4 values must be between 0 and 255.");
        return;
      }
    } else {
      if (ipv6Parts.some((p) => p === "")) {
        setError("Please complete all IPv6 fields.");
        return;
      }
      if (ipv6Parts.some((p) => !/^[0-9a-fA-F]{1,4}$/.test(p))) {
        setError("IPv6 values must be 1–4 hex digits.");
        return;
      }
    }

    const payload = {
      dataCallEnabled,                   // matches backend key
      ipAddType,
      ipType: ipAddressType,
      ipaddress: ipAddress,
      mobileNo,
      serviceproviderM: telecomOperator,
      simAvailable: "A",
      simNo: simNumber,
      simType,
      userId: "pratyusha",
    };

    try {
      setLoading(true);
      const res = await fetch("/api/server2/AMI-0.0.1/MC/saveSimMaster", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
      );

      if (!res.ok) throw new Error("Save failed");

      const result = await res.json();
      console.log("Save successful:", result);
      alert("Field Device Make saved successfully!");
      onCancel();
    } catch (err) {
      console.error("Save error:", err.message);
      setError("Failed to save Field Device Make");
    }
  };

  useEffect(() => {
    fetchAccessToken();
  }, []);

  useEffect(() => {
    if (accessToken) fetchOperators();
  }, [accessToken]);

  return (
    <Fragment>
      <Container fluid className="p-1">
        {error && (
          <Alert variant="danger" onClose={() => setError("")} dismissible>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSave} className="m-1 ml-2">
          {/* SIM Number / Mobile */}
          <Row>
            <Col xs={4}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span> SIM Number
                </Form.Label>
                <Form.Control
                  type="text"
                  value={simNumber}
                  onChange={(e) => setSimNumber(e.target.value)}
                  placeholder="Enter SIM Number"
                />
              </Form.Group>
            </Col>

            <Col xs={4}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span> Mobile Number
                </Form.Label>
                <Form.Control
                  type="text"
                  value={mobileNo}
                  onChange={(e) => setMobileNo(e.target.value)}
                  placeholder="Enter Mobile Number"
                />
              </Form.Group>
            </Col>

           <Col xs={3} style={{ marginBottom: "10px" }}>
  <FloatingFormItem
    label={
      <>
        <span className="text-danger">*</span> SIM Type
      </>
    }
    value={simType}
    required
  >
    <select
      value={simType}
      onChange={(e) => setSimType(e.target.value)}
      style={{
        width: "100%",
        padding: "6px",
        borderRadius: "4px",
        border: "1px solid #d9d9d9",
      }}
    >
      <option value="">-- Select --</option>
      <option value="GPRS">GPRS</option>
      <option value="GSM">GSM</option>
    </select>
  </FloatingFormItem>
</Col>


           <Col xs={3} style={{ marginBottom: "10px" }}>
  <FloatingFormItem label="Telecom Operator" value={telecomOperator}>
    <select
      value={telecomOperator}
      onChange={(e) => {
        setTelecomOperator(e.target.value);
        console.log("Selected Operator:", e.target.value);
      }}
      style={{
        width: "100%",
        padding: "6px",
        borderRadius: "4px",
        border: "1px solid #d9d9d9",
      }}
    >
      <option value="">-- Select --</option>
      {operatorOptions.map((op) => (
        <option key={op.id} value={op.id}>
          {op.vendorName}
        </option>
      ))}
    </select>
  </FloatingFormItem>
</Col>

          </Row>

          {/* ✅ Radio Groups */}
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label>IP Add Type</Form.Label>
                <div>
                  <Form.Check
                    inline
                    type="radio"
                    label="Static"
                    name="ipAddType"
                    value="1"
                    checked={ipAddType === "1"}
                    onChange={(e) => setIpAddType(e.target.value)}
                  />
                  <Form.Check
                    inline
                    type="radio"
                    label="Dynamic"
                    name="ipAddType"
                    value="2"
                    checked={ipAddType === "2"}
                    onChange={(e) => setIpAddType(e.target.value)}
                  />
                </div>
              </Form.Group>
            </Col>
          </Row>


          {/* IP Type + Address */}
          <Row className="mb-3">
           <Col xs={2} style={{ marginBottom: "10px" }}>
  <FloatingFormItem label="IP Type" value={ipAddressType}>
    <select
      value={ipAddressType}
      onChange={(e) => {
        const selected = e.target.value;
        setIpAddressType(selected);
        if (selected === "IPv4") {
          setIpv6Parts(["", "", "", "", "", "", "", ""]);
          setIpAddress("");
        } else {
          setIpv4Parts(["", "", "", ""]);
          setIpAddress("");
        }
      }}
      style={{
        width: "100%",
        padding: "6px",
        borderRadius: "4px",
        border: "1px solid #d9d9d9",
      }}
    >
      <option value="IPv4">IPv4</option>
      <option value="IPv6">IPv6</option>
    </select>
  </FloatingFormItem>
</Col>


            <Col xs={10}>
              <Form.Group>
                <Form.Label>IP Address</Form.Label>
                <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                  {ipAddressType === "IPv4" &&
                    ipv4Parts.map((part, i) => (
                      <Form.Control
                        key={i}
                        type="text"
                        value={part}
                        placeholder="0-255"
                        onChange={(e) => handleIpChange(i, e.target.value, "IPv4")}
                        style={{ width: "60px", textAlign: "center" }}
                      />
                    ))}
                  {ipAddressType === "IPv6" &&
                    ipv6Parts.map((part, i) => (
                      <Form.Control
                        key={i}
                        type="text"
                        value={part}
                        placeholder="xxxx"
                        onChange={(e) => handleIpChange(i, e.target.value, "IPv6")}
                        style={{ width: "70px", textAlign: "center" }}
                      />
                    ))}
                </div>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label>Data Call Enabled</Form.Label>
                <div>
                  <Form.Check
                    inline
                    type="radio"
                    label="Yes"
                    name="dataCallEnabled"
                    value="YES"
                    checked={dataCallEnabled === "YES"}
                    onChange={(e) => setDataCallEnabled(e.target.value)}
                  />
                  <Form.Check
                    inline
                    type="radio"
                    label="No"
                    name="dataCallEnabled"
                    value="NO"
                    checked={dataCallEnabled === "NO"}
                    onChange={(e) => setDataCallEnabled(e.target.value)}
                  />
                </div>
              </Form.Group>
            </Col>
          </Row>

          {/* Buttons */}
          {simNumber && mobileNo && simType && ipAddress && !error ? (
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

export default CreateSimMaster;
