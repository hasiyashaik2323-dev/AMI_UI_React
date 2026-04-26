import { Fragment, useEffect, useState } from "react";
import { Container, Form, Row, Col, Alert, Spinner } from "react-bootstrap";
import "../../../CMDS/CMDS.css";
import OfficeComponent from "../../Office";
import { Transfer } from "antd";

import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import { Select, Input } from "antd";

const UpdateFieldDevice = ({ data, onCancel }) => {
  const [accessToken, setAccessToken] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Field values
  const [fieldDeviceId, setFieldDeviceId] = useState(data.fieldDeviceId || "");
  const [fieldDeviceMakeId, setFieldDeviceMakeId] = useState(data.fieldDeviceMakeId || "");
  const [fieldDeviceTypeId, setFieldDeviceTypeId] = useState(data.fieldDeviceTypeId || "");
  const [meterProtocolId, setMeterProtocolId] = useState(data.meterProtocolId || "");
  const [meterInterfaceId, setMeterInterfaceId] = useState(data.meterInterfaceId || "");
  const [imeiNumber, setImeiNumber] = useState(data.imeiNumber || "");
  const [latitude, setLatitude] = useState(data.latitude || "");
  const [longitude, setLongitude] = useState(data.longitude || "");
  const [simNumber, setSimNumber] = useState(data.simNumber || "");
  const [meterCategory, setMeterCategory] = useState(data.meterCategory || "");
  const [officeId, setOfficeId] = useState(data.officeId || "");
  const [existingSimNumber, setExistingSimNumber] = useState(data.SimNo || "");
  const [existingMeterNumber, setExistingMeterNumber] = useState("");

  // Transfer states
  const [targetKeys, setTargetKeys] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [meterData, setMeterData] = useState([]);
  const [fdMeters, setFdMeters] = useState([]);
  const [fdTargetKeys, setFdTargetKeys] = useState([]);
  const [fdSelectedKeys, setFdSelectedKeys] = useState([]);

  // Options
  const [fieldDeviceMakeOptions, setFieldDeviceMakeOptions] = useState([]);
  const [fieldDeviceTypeOptions, setFieldDeviceTypeOptions] = useState([]);
  const [meterProtocolOptions, setMeterProtocolOptions] = useState([]);
  const [meterInterfaceOptions, setMeterInterfaceOptions] = useState([]);
  const [simAvailableOptions, setSimAvailableOptions] = useState([]);

  const [selectedOffice, setSelectedOffice] = useState("");

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const getFieldDeviceDetailByIdurl = `/api/server2/AMI-0.0.1/MC/getFieldDeviceDetailsById?id=${data.ID}`;
  const getMeterFieldevicedetailsurl = `/api/server2/AMI-0.0.1/MC/getMeterFieldevicedetails?fieldDeviceId=${data.ID}`;
  const getFdMetersUrl = `/api/server2/AMI-0.0.1/MC/getmeterdetailswithFD?fdid=${data.ID}`;

  // Handle Office selection
  const handleOfficeSelect = (officeValue) => setSelectedOffice(officeValue);

  // 🔹 Fetch Token
  const fetchAccessToken = async () => {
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
    if (!response.ok) throw new Error("Failed to authenticate");
    const tokenData = await response.json();
    return tokenData.access_token;
  };

  // 🔹 API Fetchers
  const fetchFieldDeviceMakes = async (token) => {
    const res = await fetch("/api/server2/AMI-0.0.1/MC/getAllFieldDeviceMakeDetails", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setFieldDeviceMakeOptions((await res.json()).data || []);
  };

  const fetchFieldDeviceTypes = async (token) => {
    const res = await fetch("/api/server2/AMI-0.0.1/MC/getAllFieldDeviceTypeMDetails", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setFieldDeviceTypeOptions((await res.json()).data || []);
  };

  const fetchMeterProtocols = async (token) => {
    const res = await fetch("/api/server2/AMI-0.0.1/MC/getAllProtocolDetails", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setMeterProtocolOptions((await res.json()).data || []);
  };

  const fetchMeterInterfaces = async (token) => {
    const res = await fetch("/api/server2/AMI-0.0.1/MC/getAllMeterInterfacedetails", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setMeterInterfaceOptions((await res.json()).data || []);
  };

  const fetchSimNumbers = async (token) => {
    const res = await fetch(
      "/api/server2/AMI-0.0.1/MC/getSimNoByAvailabilty?simAvailable=A",
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (res.ok) setSimAvailableOptions((await res.json()).data || []);
  };

  const fetchMetersByInterface = async (meterInterfaceId) => {
    const res = await fetch(
      `/api/server2/AMI-0.0.1/MC/getmeternumbersbyfilterbyinterface?mtrInterface=${meterInterfaceId}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (res.ok) {
      const data = await res.json();
      setMeterData(
        (data.data || []).map((m) => ({ key: m.MTR_ID, title: m.MTR_NUMBER }))
      );
    }
  };

  const fetchFdMeters = async (token) => {
    const res = await fetch(getFdMetersUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      const formatted = (data.data || []).map((m, idx) => ({
        key: idx.toString(),
        title: m.MTR_NUMBER,
      }));
      setFdMeters(formatted);
      setFdTargetKeys(formatted.map((m) => m.key));
    }
  };

  const getFieldDeviceDetailsById = async (token) => {
    const res = await fetch(getFieldDeviceDetailByIdurl, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data?.[0] || null;
  };

  const getMeterFieldevicedetails = async (token) => {
    const res = await fetch(getMeterFieldevicedetailsurl, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data?.[0] || null;
  };

  // Initialization
  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = await fetchAccessToken();
        setAccessToken(token);

        const details = await getFieldDeviceDetailsById(token);
        if (details) {
          setFieldDeviceId(details.DeviceId || "");
          setFieldDeviceMakeId(details.FDMakeId || "");
          setFieldDeviceTypeId(details.FDTypeId || "");
          setMeterProtocolId(details.ProtocolId || "");
          setMeterInterfaceId(details.InterfaceId || "");
          setImeiNumber(details.IMEINumber || "");
          setLatitude(details.latitude || "");
          setLongitude(details.longitude || "");
          setSimNumber(details.SimId || "");
          setMeterCategory(details.MeterCategory || "");
          setOfficeId(details.OfficeId || "");
          setExistingSimNumber(details.SimNo || "");
        }

        await fetchFdMeters(token);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [data.ID]);

  // Load option lists
  useEffect(() => {
    if (accessToken) {
      fetchFieldDeviceMakes(accessToken);
      fetchFieldDeviceTypes(accessToken);
      fetchMeterProtocols(accessToken);
      fetchMeterInterfaces(accessToken);
      fetchSimNumbers(accessToken);
    }
  }, [accessToken]);

  // Load interface meters if GATEWAY
  useEffect(() => {
    if (accessToken && meterInterfaceId && fieldDeviceTypeId) {
      const type = fieldDeviceTypeOptions.find((t) => t.id === fieldDeviceTypeId);
      if (type?.fieldDeviceType === "GATEWAY") {
        fetchMetersByInterface(meterInterfaceId);
      }
    }
  }, [accessToken, meterInterfaceId, fieldDeviceTypeId, fieldDeviceTypeOptions]);

  // Load existing meter details (DIRECTMODEM)
  useEffect(() => {
    const fetchExisting = async () => {
      if (accessToken) {
        const details = await getMeterFieldevicedetails(accessToken);
        if (details) {
          setExistingMeterNumber(details.MeterNumber || "");
          setMeterCategory(details.CategoryName || "");
        }
      }
    };
    fetchExisting();
  }, [accessToken, data.ID]);

  // Transfer handlers
  const onChange = (newTargetKeys) => setTargetKeys(newTargetKeys);
  const onSelectChange = (src, tgt) => setSelectedKeys([...src, ...tgt]);


  const fieldDeviceUpdate = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        deviceEntryType: meterCategory, // CAT_TYPE
        fdModel: null, // if you have model field, map it here
        fdSerialNumber: null,
        fepId: null,
        fieldDeviceId: fieldDeviceId, // FIELD_DEVICE_ID
        fieldDeviceMakeId: fieldDeviceMakeId, // FIELD_DEVIICE_MAKE
        fieldDeviceTypeId: fieldDeviceTypeId, // FIELD_DEVICE_TYPE
        firmwareId: null,
        gpslocationId: null,
        hardwareVersion: null,
        id: data.ID, // ID
        imeiNumber: imeiNumber, // IMEI_Number
        isNotified: true,
        latitude: latitude, // Latitude
        longitude: longitude, // Longitude
        macAddress: null,
        meterNumber: existingMeterNumber || null, // METER (for DIRECTMODEM)
        modeInsertType: null,
        mperiod: fdMeters.map((m) => m.title).join(","), // EXISTING_METERS
        mtrInterface: meterInterfaceId, // METER_INTERFACE
        networkId: null, // NETWORK_ID (add if available in form)
        networkType: null, // NETWORK_TYPE_CODE (add if available in form)
        obisListVersion: null,
        officeId: selectedOffice || officeId, // OFFICE
        parentId: null,
        portNo: null,
        protocolId: meterProtocolId, // METER_PROTOCOL
        simId: simNumber || null, // SIM_NO_HIDDEN
        transfermodeId: null,
        trapEnabled: null,
        userId: "Admin", // #currentUser.username# — replace with actual logged user
      };
      console.log("Update payload:", payload);
      const response = await fetch("/api/server2/AMI-0.0.1/MC/updateFieldDeviceM", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update Field Device");
      }

      alert("Field Device updated successfully!");
      onCancel();
    } catch (err) {
      console.error("Update error:", err);
      setError(err.message || "Failed to update Field Device");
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


  return (<Fragment>
    <Container fluid className="p-1">
      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}

      <Form className="m-1 ml-2">
        <Row className="mb-3">
          {/* Field Device Make */}
          <Col xs={3} style={{ marginBottom: "10px" }}>
            <FloatingFormItem label="Field Device Make" value={fieldDeviceMakeId} required>
              <Select
                value={fieldDeviceMakeId}
                onChange={(value) => setFieldDeviceMakeId(value)}
                style={{ width: "100%" }}
              >
                {fieldDeviceMakeOptions.map((f) => (
                  <Select.Option key={f.id} value={f.id}>
                    {f.name}
                  </Select.Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>

          {/* Field Device Type */}
          <Col xs={3} style={{ marginBottom: "10px" }}>
            <FloatingFormItem label="Field Device Type" value={fieldDeviceTypeId} required>
              <Select
                value={fieldDeviceTypeId}
                onChange={(value) => setFieldDeviceTypeId(value)}
                style={{ width: "100%" }}
               
              >
                {fieldDeviceTypeOptions.map((t) => (
                  <Select.Option key={t.id} value={t.id}>
                    {t.fieldDeviceType}
                  </Select.Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>

          {/* Field Device Id */}
          <Col xs={3} style={{ marginBottom: "10px" }}>
            <FloatingFormItem label="Field Device Id" value={fieldDeviceId} required>
              <Input
                
                value={fieldDeviceId}
                onChange={(e) => setFieldDeviceId(e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          {/* Meter Protocol */}
          <Col xs={3} style={{ marginBottom: "10px" }}>
            <FloatingFormItem label="Meter Protocol" value={meterProtocolId} required>
              <Select
                value={meterProtocolId}
                onChange={(value) => setMeterProtocolId(value)}
                style={{ width: "100%" }}
              >
                {meterProtocolOptions.map((m) => (
                  <Select.Option key={m.id} value={m.id}>
                    {m.protocolName}
                  </Select.Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>

          {/* Meter Interface */}
          <Col xs={3} style={{ marginBottom: "10px" }}>
            <FloatingFormItem label="Meter Interface" value={meterInterfaceId} required>
              <Select
                value={meterInterfaceId}
                onChange={(value) => setMeterInterfaceId(value)}
                style={{ width: "100%" }}
              >
                {meterInterfaceOptions.map((m) => (
                  <Select.Option key={m.id} value={m.id}>
                    {m.protocolName}
                  </Select.Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>

          {/* IMEI */}
          <Col xs={3} style={{ marginBottom: "10px" }}> 
            <FloatingFormItem label="IMEI Number" value={imeiNumber} required>
              <Input
                value={imeiNumber}
                onChange={(e) => setImeiNumber(e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          {/* Latitude */}
          <Col xs={3} style={{ marginBottom: "10px" }}>
            <FloatingFormItem label="Latitude" value={latitude} required>
              <Input
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          {/* Longitude */}
          <Col xs={3} style={{ marginBottom: "10px" }}>
            <FloatingFormItem label="Longitude" value={longitude} required>
              <Input
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          <OfficeComponent onOfficeSelect={handleOfficeSelect} />

          {/* Existing Sim Number */}
          <Col xs={3} style={{ marginBottom: "10px" }}>
            <FloatingFormItem label="Existing Sim Number" value={existingSimNumber}>
              <Input
                value={existingSimNumber}
                onChange={(e) => setExistingSimNumber(e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          {/* New Sim Number */}
          <Col xs={3} style={{ marginBottom: "10px" }}>
            <FloatingFormItem label="New Sim Number" value={simNumber}>
              <Select
                value={simNumber}
                onChange={(value) => setSimNumber(value)}
                style={{ width: "100%" }}
              >
                {simAvailableOptions.map((s) => (
                  <Select.Option key={s.SimId} value={s.SimId}>
                    {s.SimNo}
                  </Select.Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>

          {/* DIRECTMODEM */}
          {fieldDeviceTypeOptions.find((t) => t.id === fieldDeviceTypeId)?.fieldDeviceType ===
            "DIRECTMODEM" && (
              <>
                <Col xs={3} style={{ marginBottom: "10px" }}>
                  <FloatingFormItem label="Meter Category" value={meterCategory}>
                    <Select
                      value={meterCategory}
                      onChange={(value) => setMeterCategory(value)}
                      style={{ width: "100%" }}
                    >
                      <Select.Option value="">-- Select --</Select.Option>
                      <Select.Option value="Consumer">Consumer</Select.Option>
                      <Select.Option value="Interface">Interface</Select.Option>
                      <Select.Option value="Asset">Asset</Select.Option>
                    </Select>
                  </FloatingFormItem>
                </Col>

                <Col xs={3} style={{ marginBottom: "10px" }}>
                  <FloatingFormItem label="Existing Meter Number" value={existingMeterNumber}>
                    <Input
                      value={existingMeterNumber}
                      onChange={(e) => setExistingMeterNumber(e.target.value)}
                    />
                  </FloatingFormItem>
                </Col>
              </>
            )}

          {/* GATEWAY */}
          {fieldDeviceTypeOptions.find((t) => t.id === fieldDeviceTypeId)?.fieldDeviceType ===
            "GATEWAY" && (
              <>
                <Col xs={12}>
                  <h6>Map New Meters to RF Device</h6>
                  <Transfer
                    dataSource={meterData}
                    titles={["Available Meters", "Selected Meters"]}
                    targetKeys={targetKeys}
                    selectedKeys={selectedKeys}
                    onChange={(nextTargetKeys) => setTargetKeys(nextTargetKeys)}
                    onSelectChange={(src, tgt) => setSelectedKeys([...src, ...tgt])}
                    render={(item) => item.title}
                    listStyle={{ width: 250, height: 300 }}
                  />
                </Col>

                <Col xs={12} className="mt-3">
                  <h6>Existing Meters Mapped to RF Device</h6>
                  <Transfer
                    dataSource={fdMeters}
                    titles={["Available FD Meters", "Selected FD Meters"]}
                    targetKeys={fdTargetKeys}
                    selectedKeys={fdSelectedKeys}
                    onChange={(nextTargetKeys) => setFdTargetKeys(nextTargetKeys)}
                    onSelectChange={(src, tgt) => setFdSelectedKeys([...src, ...tgt])}
                    render={(item) => item.title}
                    listStyle={{ width: 250, height: 300 }}
                  />
                </Col>
              </>
            )}
        </Row>

        {/* Buttons */}
        <Row className="m-1">
          <Col className="spaced-flex-start">
            <button size="sm" className="submit-button" onClick={fieldDeviceUpdate}>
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

export default UpdateFieldDevice;
