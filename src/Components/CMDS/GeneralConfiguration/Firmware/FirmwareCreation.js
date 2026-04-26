
import { Fragment, useState, useEffect } from "react";
import { Form, Col, Container, Row, Spinner, Alert } from "react-bootstrap";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import { Input, Select } from "antd";

const CreateFirmware = ({ onCancel }) => {

    const [firmware, setFirmware] = useState("D");
    const [protocols, setProtocols] = useState([]); // list of protocols
    const [selectedProtocol, setSelectedProtocol] = useState(""); // chosen protocol
    const [meterInterfaces, setMeterInterfaces] = useState([]); // list of interfaces
    const [selectedMeterInterface, setSelectedMeterInterface] = useState(""); // chosen interface
    const [fieldDeviceTypeId, setFieldDeviceTypeId] = useState("");
    const [fieldDeviceTypeOptions, setFieldDeviceTypeOptions] = useState([]);
    const [fieldDeviceMakeId, setFieldDeviceMakeId] = useState("");
    const [fieldDeviceMakeOptions, setFieldDeviceMakeOptions] = useState([]);
    const[firmwareVersion,setFirmwareVersion]=useState("");
    // 🔹 Access Token State
    const [accessToken, setAccessToken] = useState("");
    // 🔹 Error and Loading States
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    // 🔹 Token URL
    const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";



    // 🔹 Fetch Access Token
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


    const fetchProtocol = async (token) => {
        try {
            const res = await fetch(`/api/server2/AMI-0.0.1/MC/getAllProtocolDetails`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Failed to fetch Protocol");
            const data = await res.json();
            setProtocols(data.data || []); // ✅ save list in protocols
        } catch (err) {
            console.error("Fetch Protocol error:", err.message);
            setError("Failed to fetch Protocol");
        }
    };

    const fetchInterfaces = async (token) => {
        try {
            const res = await fetch(`/api/server2/AMI-0.0.1/MC/getAllMeterInterfacedetails`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Failed to fetch Interfaces");
            const data = await res.json();
            setMeterInterfaces(data.data || []); // ✅ save list in meterInterfaces
        } catch (err) {
            console.error("Fetch Interfaces error:", err.message);
            setError("Failed to fetch Interfaces");
        }
    };


    // 🔹 Fetch Types
    const fetchFieldDeviceTypes = async (token) => {
        try {
            const res = await fetch(
                "/api/server2/AMI-0.0.1/MC/getAllFieldDeviceTypeMDetails",
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (!res.ok) throw new Error("Failed to fetch Field Device Types");
            const data = await res.json();
            setFieldDeviceTypeOptions(data.data || []);
        } catch (err) {
            console.error("Fetch types error:", err.message);
            setError("Failed to load Field Device Types");
        }
    };

    // 🔹 Fetch Makes
    const fetchFieldDeviceMakes = async (token) => {
        try {
            const res = await fetch(
                "/api/server2/AMI-0.0.1/MC/getAllFieldDeviceMakeDetails",
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (!res.ok) throw new Error("Failed to fetch Field Device Makes");
            const data = await res.json();
            setFieldDeviceMakeOptions(data.data || []);
        } catch (err) {
            console.error("Fetch makes error:", err.message);
            setError("Failed to load Field Device Makes");
        }
    };


    useEffect(() => {
        if (accessToken) {
            fetchProtocol(accessToken);
            fetchInterfaces(accessToken);
            fetchFieldDeviceTypes(accessToken)
            fetchFieldDeviceMakes(accessToken);
        }
    }, [accessToken]);

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
    }


    return (
        <Fragment>
            <Container fluid className="p-1">
                {error && (
                    <Alert variant="danger" onClose={() => setError("")} dismissible>
                        {error}
                    </Alert>
                )}
                <Form onSubmit={handleSave} className="m-1 ml-2">
                    <h2 className="header-style"> Personal Details </h2>
                    <Row className="mb-3">

                        <Col xs={4} style={{ marginBottom: "10px" }}>
                            <Form.Group>

                                <div style={{ display: "flex", gap: "20px", marginTop: "5px" }}>
                                    <Form.Check
                                        inline
                                        type="radio"
                                        label="Device Firmware"
                                        name="firmware"
                                        value="D"
                                        checked={firmware === "D"}
                                        onChange={() => setFirmware("D")}
                                    />
                                    <Form.Check
                                        inline
                                        type="radio"
                                        label="Meter Firmware"
                                        name="firmware"
                                        value="M"
                                        checked={firmware === "M"}
                                        onChange={() => setFirmware("M")}
                                    />
                                </div>
                            </Form.Group>
                        </Col>
                    </Row>

                    <Row className="mb-3">
                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Meter Protocol" value={selectedProtocol} required>
                                <Select
                                    value={selectedProtocol}
                                    onChange={(value) => setSelectedProtocol(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">NA</Select.Option>
                                    {protocols.map((t) => (
                                        <Select.Option key={t.id} value={t.id}>
                                            {t.protocolName}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Meter Interface" value={selectedMeterInterface} required>
                                <Select
                                    value={selectedMeterInterface}
                                    onChange={(value) => setSelectedMeterInterface(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">NA</Select.Option>
                                    {meterInterfaces.map((t) => (
                                        <Select.Option key={t.id} value={t.id}>
                                            {t.protocolName}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </FloatingFormItem>
                        </Col>

                    </Row>
                    <Row className="mb-3">
                        {/* 🔹 Field Device Type */}
                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Field Device Type" value={fieldDeviceTypeId}>
                                <Select
                                    value={fieldDeviceTypeId || undefined}
                                    onChange={(value) => setFieldDeviceTypeId(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">NA</Select.Option>
                                    {fieldDeviceTypeOptions.map((t) => (
                                        <Select.Option key={t.id} value={t.fieldDeviceType}>
                                            {t.fieldDeviceType}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </FloatingFormItem>
                        </Col>
                        {/* 🔹 Field Device Make */}
                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Field Device Make" value={fieldDeviceMakeId}>
                                <Select
                                    value={fieldDeviceMakeId || undefined}
                                    onChange={(value) => setFieldDeviceMakeId(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">NA</Select.Option>
                                    {fieldDeviceMakeOptions.map((f) => (
                                        <Select.Option key={f.id} value={f.id}>
                                            {f.name}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </FloatingFormItem>
                        </Col>


                        <Col xs={4} style={{ marginBottom: "10px" ,marginTop:"10px"}}>
                            <FloatingFormItem label="firmwareVersion" value={"Firmware Version"} required>
                                <Input
                                    value={firmwareVersion}
                                    onChange={(e) => setFirmwareVersion(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>
                    </Row>


                </Form>
            </Container>
        </Fragment>
    );
};

export default CreateFirmware;