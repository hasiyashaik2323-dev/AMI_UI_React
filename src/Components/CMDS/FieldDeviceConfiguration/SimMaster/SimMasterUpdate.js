import { Fragment, useEffect, useState, useRef } from "react";
import { Container, Form, Row, Col, Alert, Spinner } from "react-bootstrap";
import "../../../CMDS/CMDS.css";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";

const UpdateSimMaster = ({ data, onCancel }) => {
  const [simNumber, setSimNumber] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [ipAddress, setIpAddress] = useState("");
  const [simType, setSimType] = useState("");
  const [telecomOperator, setTelecomOperator] = useState("");
  const [operatorOptions, setOperatorOptions] = useState([]);

  const [ipAddType, setIpAddType] = useState("1");
  const [ipAddressType, setIpAddressType] = useState("IPv6");
  const [dataCallEnabled, setDataCallEnabled] = useState("NO");

  const [ipv4Parts, setIpv4Parts] = useState(["", "", "", ""]);
  const [ipv6Parts, setIpv6Parts] = useState(["", "", "", "", "", "", "", ""]);

  const ipv4Refs = useRef([]);
  const ipv6Refs = useRef([]);

  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");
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

  // ✅ Fetch Operators
  const fetchOperators = async () => {
    try {
      const res = await fetch(
        "/api/server2/AMI-0.0.1/MC/getAllServiceproviderMDetails",
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const json = await res.json();
      setOperatorOptions(json.data || []);
    } catch (err) {
      setError("Failed to load operators");
    }
  };

  // ✅ Fetch SIM details by simId
  const fetchSimDetails = async () => {
    try {
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/getSimnoandipaddressdetails?simId=${data.ID}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const json = await res.json();
      if (json.status && json.data.length > 0) {
        const d = json.data[0];
        setSimNumber(d.SimNumber);
        setMobileNo(d.MobileNo);
        setSimType(d.SimType);
        setIpAddType(d.IPAddType);
        setIpAddressType(d.IPType);
        setDataCallEnabled(d.DatacalEnabled);
        setTelecomOperator(d.ServiceProvider);
        setIpAddress(d.IPAddress);

        // Split IP for form
        if (d.IPType === "IPv4") {
          const parts = d.IPAddress.split(".");
          setIpv4Parts(parts);
        } else {
          const parts = d.IPAddress.split(":");
          setIpv6Parts(parts);
        }
      }
    } catch (err) {
      setError("Failed to load SIM details");
    }
  };

  // ✅ Save updated SIM
  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");

    if (!simNumber || !mobileNo || !simType || !telecomOperator) {
      setError("All fields are required.");
      return;
    }

    const payload = {
      dataCallEnabled:dataCallEnabled,
      id: data.ID,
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
      const res = await fetch("/api/server2/AMI-0.0.1/MC/updateSimMaster", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Update failed");
      const result = await res.json();
      alert("SIM Master updated successfully!");
      onCancel();
    } catch (err) {
      setError("Failed to update SIM Master");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccessToken();
  }, []);

  useEffect(() => {
    if (accessToken) {
      fetchOperators();
      fetchSimDetails();
    }
  }, [accessToken]);

  return (
    <Fragment>
      <Container fluid className="p-2">
        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleUpdate}>
          <Row>
           <Col xs={3} style={{ marginBottom: "10px" ,marginTop:"10px"}}>
  <FloatingFormItem label="SIM Number" value={simNumber}>
    <input
      type="text"
      value={simNumber}
      onChange={(e) => setSimNumber(e.target.value)}
      style={{
        width: "100%",
        padding: "6px",
        borderRadius: "4px",
        border: "1px solid #d9d9d9",
      }}
    />
  </FloatingFormItem>
</Col>


           <Col xs={3} style={{ marginBottom: "10px" ,marginTop:"10px"}}>
  <FloatingFormItem label="Mobile Number" value={mobileNo}>
    <input
      type="text"
      value={mobileNo}
      onChange={(e) => setMobileNo(e.target.value)}
      style={{
        width: "100%",
        padding: "6px",
        borderRadius: "4px",
        border: "1px solid #d9d9d9",
      }}
    />
  </FloatingFormItem>
</Col>


           <Col xs={3} style={{ marginBottom: "10px",marginTop:"10px" }}>
  <FloatingFormItem label="SIM Type" value={simType}>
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
      <option value="GPRS">GPRS</option>
      <option value="GSM">GSM</option>
    </select>
  </FloatingFormItem>
</Col>

          </Row>

          <Row>
            <Col xs={3} style={{ marginBottom: "10px" }}>
  <FloatingFormItem label="Telecom Operator" value={telecomOperator}>
    <select
      value={telecomOperator}
      onChange={(e) => setTelecomOperator(e.target.value)}
      style={{
        width: "100%",
        padding: "6px",
        borderRadius: "4px",
        border: "1px solid #d9d9d9",
      }}
    >
      <option value="">-- Select --</option>
      {operatorOptions.map((op) => (
        <option key={op.id} value={op.vendorCode}>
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
           <Col xs={2} style={{ marginBottom: "10px",marginTop:"10px" }}>
  <FloatingFormItem label="IP Type" value={ipAddressType}>
    <select
      value={ipAddressType}
      onChange={(e) => {
        const selected = e.target.value;
        setIpAddressType(selected);
        if (selected === "IPv4") {
          setIpv6Parts(Array(8).fill(""));
          setIpAddress("");
        } else {
          setIpv4Parts(Array(4).fill(""));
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



            <Col xs={10} style={{ marginBottom: "10px" ,marginTop:"10px"}}>
  <FloatingFormItem label="IP Address" value={ipAddress}>
    <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
      {ipAddressType === "IPv4" &&
        ipv4Parts.map((part, i) => (
          <input
            key={i}
            type="text"
            value={part}
            placeholder="0-255"
            onChange={(e) => handleIpChange(i, e.target.value, "IPv4")}
            style={{
              width: "60px",
              textAlign: "center",
              padding: "6px",
              borderRadius: "4px",
              border: "1px solid #d9d9d9",
            }}
          />
        ))}
      {ipAddressType === "IPv6" &&
        ipv6Parts.map((part, i) => (
          <input
            key={i}
            type="text"
            value={part}
            placeholder="xxxx"
            onChange={(e) => handleIpChange(i, e.target.value, "IPv6")}
            style={{
              width: "70px",
              textAlign: "center",
              padding: "6px",
              borderRadius: "4px",
              border: "1px solid #d9d9d9",
            }}
          />
        ))}
    </div>
  </FloatingFormItem>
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

export default UpdateSimMaster;

