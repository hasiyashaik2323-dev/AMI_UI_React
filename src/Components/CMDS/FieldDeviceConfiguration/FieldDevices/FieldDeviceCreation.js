import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert } from "react-bootstrap";
import "../../../CMDS/CMDS.css";
import OfficeComponent from "../../Office";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import { Select, Input, Transfer } from "antd";

/**
 * CreateFieldDevice is a React functional component for creating a new Field Device.
 * It provides a form to input device details such as make, type, protocol, interface, IMEI, location, SIM availability, and office selection.
 * The component fetches required dropdown options from backend APIs and handles authentication via an access token.
 * On form submission, it sends the device data to the backend for saving.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {Function} props.onCancel - Callback function to be called when the user cancels the creation process.
 *
 * @returns {JSX.Element} The rendered component for creating a Field Device.
 */
const CreateFieldDevice = ({ onCancel }) => {
    // 🔹 State Variables

    const [fieldDeviceId, setFieldDeviceId] = useState("");
    const [fieldDeviceMakeId, setFieldDeviceMakeId] = useState("");
    const [fieldDeviceMakeOptions, setFieldDeviceMakeOptions] = useState([]);
    const [fieldDeviceTypeId, setFieldDeviceTypeId] = useState("");
    const [fieldDeviceTypeOptions, setFieldDeviceTypeOptions] = useState([]);
    const [meterProtocolId, setMeterProtocolId] = useState("");
    const [meterProtocolOptions, setMeterProtocolOptions] = useState([]);
    const [meterInterfaceId, setMeterInterfaceId] = useState("");
    const [meterInterfaceOptions, setMeterInterfaceOptions] = useState([]);
    const [imeiNumber, setImeiNumber] = useState("");
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [simAvailable, setSimAvailable] = useState(false);
    const [simNumber, setSimNumber] = useState("");
    const [simAvailableOptions, setSimAvailableOptions] = useState([]);
    const [selectedOffice, setSelectedOffice] = useState("");
    const [meterCategory, setMetercategory] = useState([]);
    const [targetKeys, setTargetKeys] = useState([]);
    const [selectedKeys, setSelectedKeys] = useState([]);
    const [meterData, setMeterData] = useState([]);
    const [assetAndInterfaceMeters, setAssetAndInterfaceMeters] = useState("");
    const [assetAndInterfaceMetersOptions, setAssetAndInterfaceMetersOptions] = useState([]);
    const [consumerMeters, setConsumerMeters] = useState("");
    const [consumerMetersOptions, setConsumerMetersOptions] = useState([]);

    // 🔹 Access Token State
    const [accessToken, setAccessToken] = useState("");
    // 🔹 Error and Loading States
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    // 🔹 Token URL
    const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";





    const handleOfficeSelect = (officeValue) => {
        setSelectedOffice(officeValue); // Store in parent
    };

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

    // 🔹 Fetch Meter Protocols

    const fetchMeterProtocols = async (token) => {
        try {
            const res = await fetch(
                "/api/server2/AMI-0.0.1/MC/getAllProtocolDetails",
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (!res.ok) throw new Error("Failed to fetch Meter Protocols");
            const data = await res.json();
            setMeterProtocolOptions(data.data || []);
        } catch (err) {
            console.error("Fetch meter protocols error:", err.message);
            setError("Failed to load Meter Protocols");
        }
    };

    useEffect(() => {
        fetchAccessToken();
    }, []);

    // Fetch meter interfaces
    const fetchMeterInterfaces = async (token) => {
        try {
            const res = await fetch(
                "/api/server2/AMI-0.0.1/MC/getAllMeterInterfacedetails",
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch Meter Interfaces");
            const data = await res.json();
            setMeterInterfaceOptions(data.data || []);
        } catch (err) {
            console.error("Fetch meter interfaces error:", err.message);
            setError("Failed to load Meter Interfaces");

        }

    };
    // 🔹 Fetch Sim Available Options
    const fetchSimNumbers = async () => {
        try {
            const res = await fetch(
                "/api/server2/AMI-0.0.1/MC/getSimNoByAvailabilty?simAvailable=A",
                {
                    headers: { Authorization: `Bearer ${accessToken}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch SIM Available Options");
            const data = await res.json();
            setSimAvailableOptions(data.data || []);
        } catch (err) {
            console.error("Fetch SIM Available Options error:", err.message);
            setError("Failed to load SIM Available Options");
        }
    };

    //multi select box meters
    const fetchMetersByInterface = async (meterInterfaceId) => {
        try {
            const res = await fetch(
                `/api/server2/AMI-0.0.1/MC/getmeternumbersbyfilterbyinterface?mtrInterface=${meterInterfaceId}`,
                {
                    headers: { Authorization: `Bearer ${accessToken}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch meters");
            const data = await res.json();
            // Transform API data to Transfer component format
            const formattedData = (data.data || []).map((m) => ({
                key: m.MTR_ID,
                title: m.MTR_NUMBER
            }));
            setMeterData(formattedData);
        } catch (err) {
            console.error("Fetch meters error:", err.message);
            setError("Failed to load meter numbers");
        }
    };

    //assetAndInterfaceMeters

    const fetchAssetAndInterfaceMeters = async () => {
        try {
            const res = await fetch(
                "/api/server2/AMI-0.0.1/MC/getmetersListByMeterCategory",
                {
                    headers: { Authorization: `Bearer ${accessToken}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch Meter numbers");
            const data = await res.json();
            setAssetAndInterfaceMetersOptions(data.data || []);
        } catch (err) {
            console.error("Fetch assetAndInterfaceMetersOptions error:", err.message);
            setError("Failed to load assetAndInterfaceMetersOptions");
        }
    };

    //consumerMeters
    const fetchconsumerMeters = async () => {
        try {
            const res = await fetch(
                `/api/server2/AMI-0.0.1/MC/findByCategoryTypeAndFieldMtrAvailable?categoryType=C&&fieldMtrAvail=A`,
                {
                    headers: { Authorization: `Bearer ${accessToken}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch Meter numbers");
            const data = await res.json();
            setConsumerMetersOptions(data.data || []);
        } catch (err) {
            console.error("Fetch fetchconsumerMeters error:", err.message);
            setError("Failed to  fetchconsumerMeters");
        }
    };


    // Handle transfer (move between boxes)
    const onChange = (newTargetKeys) => {
        setTargetKeys(newTargetKeys);
    };

    // Handle selection change inside boxes
    const onSelectChange = (sourceSelectedKeys, targetSelectedKeys) => {
        setSelectedKeys([...sourceSelectedKeys, ...targetSelectedKeys]);
    };

    useEffect(() => {
        if (accessToken) {
            fetchFieldDeviceMakes(accessToken);
            fetchFieldDeviceTypes(accessToken);
            fetchMeterProtocols(accessToken);
            fetchMeterInterfaces(accessToken);
            fetchSimNumbers(accessToken);
            fetchAssetAndInterfaceMeters(accessToken);
            fetchconsumerMeters(accessToken);
        }
    }, [accessToken]);


    useEffect(() => {
        if (accessToken && meterInterfaceId && fieldDeviceTypeId === "GATEWAY") {
            fetchMetersByInterface(meterInterfaceId);
        }
    }, [accessToken, meterInterfaceId, fieldDeviceTypeId]);


    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        // 🔹 Decide meterNumber based on category
        let meterNumber = "";
        if (meterCategory === "Interface" || meterCategory === "Asset") {
            meterNumber = assetAndInterfaceMeters;
        } else if (meterCategory === "Consumer") {
            meterNumber = consumerMeters;
        }

        // 🔹 Decide fdModel only for GATEWAY (multi meters)
        let fdModel = null;
        if (fieldDeviceTypeId === "GATEWAY") {
            fdModel = targetKeys; // multiple meters selected
        }

        const payload = {
            deviceEntryType: meterCategory,                 // CAT_TYPE
            fdModel: fdModel,                               // MTR_MULTI
            fdSerialNumber: null,
            fepId: null,
            fieldDeviceId: fieldDeviceId,                   // FIELD_DEVICE_ID
            fieldDeviceMakeId: fieldDeviceMakeId,           // FIELD_DEVICE_MAKE
            fieldDeviceTypeId: fieldDeviceTypeId,           // FIELD_DEVICE_TYPE
            firmwareId: null,
            gpslocationId: null,
            hardwareVersion: null,
            imeiNumber: imeiNumber,                         // IMEI_Number
            isNotified: true,
            latitude: latitude,                             // Latitude
            longitude: longitude,                           // Longitude
            macAddress: null,
            meterNumber: meterNumber,                       // METER
            modeInsertType: null,
            mperiod: null,
            mtrInterface: meterInterfaceId,                 // METER_INTERFACE
            networkId: null,
            networkType: null,
            obisListVersion: null,
            officeId: selectedOffice,                       // OFFICE_ID
            parentId: null,
            portNo: null,
            protocolId: meterProtocolId,                    // METER_PROTOCOL
            simId: simNumber,                               // SIM_NO
            transfermodeId: null,
            trapEnabled: null,
            userId: "pratyusha",                            // current user
            simAvailable: simAvailable                      // SIMAVAILABLE
        };

        try {
            const response = await fetch(
                "/api/server2/AMI-0.0.1/MC/saveFieldDeviceM",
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
            alert("Field Device saved successfully!");
            onCancel();
        } catch (err) {
            console.error("Save error:", err.message);
            setError("Failed to save Field Device");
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

                <Form onSubmit={handleSave} className="m-1 ml-2">
                    <Row className="mb-3" >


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


                        {/* 🔹 Field Device Id */}
                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Field Device Id" value={fieldDeviceId} required>
                                <Input
                                    value={fieldDeviceId}
                                    onChange={(e) => setFieldDeviceId(e.target.value)}
                                />
                            </FloatingFormItem>
                        </Col>

                        {/* 🔹 Meter Protocol */}
                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Meter Protocol" value={meterProtocolId} required>
                                <Select
                                    value={meterProtocolId || undefined}
                                    onChange={(value) => setMeterProtocolId(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">NA</Select.Option>
                                    {meterProtocolOptions.map((m) => (
                                        <Select.Option key={m.id} value={m.id}>
                                            {m.protocolName}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </FloatingFormItem>
                        </Col>


                        {/* 🔹 Meter Interface */}
                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Meter Interface" value={meterInterfaceId} required>
                                <Select
                                    value={meterInterfaceId || undefined}
                                    onChange={(value) => setMeterInterfaceId(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">NA</Select.Option>
                                    {meterInterfaceOptions.map((m) => (
                                        <Select.Option key={m.id} value={m.id}>
                                            {m.protocolName}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </FloatingFormItem>
                        </Col>



                        {/* 🔹 IMEI Number */}
                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="IMEI Number" value={imeiNumber} required>
                                <Input
                                    value={imeiNumber}
                                    onChange={(e) => setImeiNumber(e.target.value)}
                                />
                            </FloatingFormItem>
                        </Col>

                        {/* 🔹 Latitude */}
                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Latitude" value={latitude} required>
                                <Input
                                    value={latitude}
                                    onChange={(e) => setLatitude(e.target.value)}
                                />
                            </FloatingFormItem>
                        </Col>


                        {/* 🔹 Longitude */}
                        <Col xs={3} style={{ marginBottom: "10px" }} >
                            <FloatingFormItem label="Longitude" value={longitude} required>
                                <Input
                                    value={longitude}
                                    onChange={(e) => setLongitude(e.target.value)}
                                />
                            </FloatingFormItem>
                        </Col>

                        {/* Office Component */}
                        <OfficeComponent onOfficeSelect={handleOfficeSelect} />

                        {/* 🔹 SIM Available */}
                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="SIM Available" value={simAvailable}>
                                <Select
                                    value={simAvailable || undefined}
                                    onChange={(value) => {
                                        setSimAvailable(value);
                                        if (value !== "Yes") setSimNumber(""); // clear SIM number if not Yes
                                    }}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">-- Select --</Select.Option>
                                    <Select.Option value="Yes">Yes</Select.Option>
                                    <Select.Option value="No">No</Select.Option>
                                </Select>
                            </FloatingFormItem>
                        </Col>
                    </Row>
                    <Row className="mb-3">
                        {/* 🔹 SIM Number - only show if Yes */}
                        {simAvailable === "Yes" && (
                            <Col xs={3} style={{ marginBottom: "10px" }}>
                                <FloatingFormItem label="SIM Number" value={simNumber}>
                                    <Select
                                        value={simNumber || undefined}
                                        onChange={(value) => setSimNumber(value)}
                                        style={{ width: "100%" }}
                                    >
                                        <Select.Option value="">NA</Select.Option>
                                        {simAvailableOptions.map((s) => (
                                            <Select.Option key={s.SimId} value={s.SimId}>
                                                {s.SimNo}
                                            </Select.Option>
                                        ))}
                                    </Select>
                                </FloatingFormItem>
                            </Col>
                        )}

                        {/* 🔹 Meter Category - only show if DIRECTMODEM */}
                        {fieldDeviceTypeId === "DIRECTMODEM" && (
                            <Col xs={3} style={{ marginBottom: "10px" }}>
                                <FloatingFormItem label="Meter Category" value={meterCategory}>
                                    <Select
                                        value={meterCategory || undefined}
                                        onChange={(value) => setMetercategory(value)}
                                        style={{ width: "100%" }}
                                    >
                                        <Select.Option value="">-- Select --</Select.Option>
                                        <Select.Option value="Consumer">Consumer</Select.Option>
                                        <Select.Option value="Interface">Interface</Select.Option>
                                        <Select.Option value="Asset">Asset</Select.Option>
                                    </Select>
                                </FloatingFormItem>
                            </Col>
                        )}
                    </Row>




                    {/* Multi select box */}
                    {fieldDeviceTypeId === "GATEWAY" && (
                        <Row>
                            <Col span={24}>
                                <Transfer
                                    dataSource={meterData}
                                    titles={["Available Meters", "Selected Meters"]}
                                    targetKeys={targetKeys}
                                    selectedKeys={selectedKeys}
                                    onChange={onChange}
                                    onSelectChange={onSelectChange}
                                    render={(item) => item.title}
                                    listStyle={{
                                        width: 200,
                                        height: 300
                                    }}
                                    oneWay={false} // allow moving both ways
                                />
                            </Col>
                        </Row>
                    )}


                    {/* Show this only if meterCategory is Interface or Asset */}
                    {fieldDeviceTypeId === "DIRECTMODEM" &&
                        (meterCategory === "Interface" || meterCategory === "Asset") && (
                            <Row>
                                <Col xs={3} style={{ marginBottom: "10px" }}>
                                    <Form.Group controlId="meterNumber">
                                        <Form.Label>
                                            <span className="text-danger">*</span> Meters
                                        </Form.Label>
                                        <Form.Control
                                            as="select"
                                            value={assetAndInterfaceMeters}
                                            onChange={(e) => setAssetAndInterfaceMeters(e.target.value)}
                                        >
                                            <option value="">NA</option>
                                            {assetAndInterfaceMetersOptions.map((f) => (
                                                <option key={f.MeterNumber} value={f.MeterNumber}>
                                                    {f.MeterNumber}
                                                </option>
                                            ))}
                                        </Form.Control>
                                    </Form.Group>
                                </Col>
                            </Row>
                        )}




                    {/* Show this only if meterCategory is Consumer */}
                    {fieldDeviceTypeId === "DIRECTMODEM" &&
                        (meterCategory === "Consumer") && (
                            <Row>
                                <Col xs={3}>
                                    <Form.Group controlId="meterNumber">
                                        <Form.Label>
                                            <span className="text-danger">*</span> Meters
                                        </Form.Label>
                                        <Form.Control
                                            as="select"
                                            value={consumerMeters}
                                            onChange={(e) => setConsumerMeters(e.target.value)}
                                        >
                                            <option value="">NA</option>
                                            {consumerMetersOptions.map((f) => (
                                                <option key={f.MeterNumber} value={f.MeterNumber}>
                                                    {f.MeterNumber}
                                                </option>
                                            ))}
                                        </Form.Control>
                                    </Form.Group>
                                </Col>
                            </Row>
                        )}


                    {fieldDeviceId && fieldDeviceMakeId && fieldDeviceTypeId && meterProtocolId && !error ? (
                        <Row className="m-1">
                            <Col className="d-flex gap-2" style={{ margin: "10px" }}>
                                <button
                                    className="submit-button"
                                    onClick={handleSave}
                                >
                                    Save
                                </button>
                                <button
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

export default CreateFieldDevice;
