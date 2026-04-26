import { useState, useEffect, use } from "react";
import { Form, Col, Button, Container, Row, Spinner, Alert, Table } from "react-bootstrap";
import { MeteringMode, MeterStatus, PaymentMode } from "./Enums/Enums";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import "../../../CMDS/CMDS.css";
import { FaRegCalendarAlt } from "react-icons/fa";
/**
 * Component: MeterMasterUpdate
 * Purpose: Provides a form to update Meter Master details,
 * including fetching dropdowns, pre-filling existing data,
 * and submitting updated values.
 *
 * Props:
 * - data: Object with existing meter master data (optional)
 * - onCancel: Function to close the form or modal
 */
const log = {
  info: console.log.bind(console, "[MeterMasterUpdate]"),
  error: console.error.bind(console, "[MeterMasterUpdate]"),
};

const MeterMasterUpdate = ({ data, onCancel }) => {
  const [meterNumber, setMeterNumber] = useState("");
  const [meterTypes, setMeterTypes] = useState([]);
  const [meterManufacturers, setMeterManufacturers] = useState([]);
  const [protocols, setProtocols] = useState([]);
  const [meterInterface, setMeterInterface] = useState([]);
  const [multiplicationFactor, setMultiplicationFactor] = useState("");
  const [meterCategory, setMeterCategory] = useState([]);
  const [meterSerialNumber, setMeterSerialNumber] = useState("");
  const [relayStatus, setRelayStatus] = useState("");
  const [energized, setEnergized] = useState("");
  const [mode, setMode] = useState(MeteringMode);
  const [meterStatus, setMeterStatus] = useState(MeterStatus);
  const [meterInstallationDate, setMeterInstallationDate] = useState(null);
  const [kvaReading, setKvaReading] = useState("");
  const [kwhReading, setKwhReading] = useState("");
  const [kvahReading, setKvahReading] = useState("");
  const [paymemtMode, setPaymentMode] = useState(PaymentMode);
  const [ctRatioNumerator, setCtRatioNumerator] = useState("");
  const [subscriptionnumber, setSubscriptionNumber] = useState("");
  const [vtRationNumerator, setVtRatioNumerator] = useState("");
  const [ctRatioDenominator, setCtRatioDenominator] = useState("");
  const [vtRatioDenominator, setVtRatioDenominator] = useState("");
  const [hesVendor, setHesVendor] = useState([]);
  const [lpInterval, setLpInterval] = useState("");
  const [dpInterval, setDpInterval] = useState("");
  const [categoryType, setCategoryType] = useState("");



  const [selectedMeterType, setSelectedMeterType] = useState("");
  const [selectedManufacturer, setSelectedManufacturer] = useState("");
  const [selectedProtocol, setSelectedProtocol] = useState("");
  const [selectedMeterInterface, setSelectedMeterInterface] = useState("");
  const [selectedMeterCategory, setSelectedMeterCategory] = useState("");
  const [selectedHesVendor, setSelectedHesVendor] = useState("");






  const [additionalDetails, setAdditionalDetails] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [errorDetails, setErrorDetails] = useState(null);
  // API endpoint URLs
  const tokenUrl = "/api/server3/AMI-0.0.1/oauth/token";
  const meterManufacturerUrl = "/api/server2/AMI-0.0.1/MC/findAllMeterMakeWithMeterManfacturer";
  const meterTypeUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterTypeDetails";
  const protocolUrl = "/api/server2/AMI-0.0.1/MC/getAllProtocolDetails";
  const meterInterfaceUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterInterfacedetails";
  const metercategoryUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterCategoryMDetails";
  const hesVendorUrl = "/api/server2/AMI-0.0.1/MC/getAllHesVendorMDetails";

  /**
 * Fetch OAuth access token.
 * Logs success or failure.
 */
  const fetchAccessToken = async () => {
    log.info("🔑 Attempting to fetch OAuth token...");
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

    if (!tokenResponse.ok) {
      log.error("❌ Token request failed with status:", tokenResponse.status);
      throw new Error("Failed to obtain access token. Please check credentials.");
    }

    const tokenData = await tokenResponse.json();
    log.info("✅ OAuth token fetched successfully");
    return tokenData.access_token;
  };


  /**
   * Fetch all dropdowns: Meter Types, Manufacturers, Protocols, Interfaces, Categories, Hes Vendors.
   */
  const fetchDropdownData = async () => {
    log.info("📌 Fetching dropdown data...");
    try {
      const token = await fetchAccessToken();
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch Meter Types
      const typeResp = await fetch(meterTypeUrl, { headers });
      const typeJson = await typeResp.json();
      if (typeResp.ok && typeJson.status && typeJson.data) {
        log.info(`✅ Meter Types fetched: ${typeJson.data.length}`);
        setMeterTypes(typeJson.data);
      }
      else {
        log.error("❌ Failed fetching Meter Types");
      }

      // Fetch Manufacturers
      const manufResp = await fetch(meterManufacturerUrl, { headers });
      const manufJson = await manufResp.json();
      if (manufResp.ok && manufJson.status && manufJson.data) {
        setMeterManufacturers(manufJson.data);
      }

      // Fetch Protocols
      const protocolResp = await fetch(protocolUrl, { headers });
      const protocolJson = await protocolResp.json();
      if (protocolResp.ok && protocolJson.status && protocolJson.data) {
        setProtocols(protocolJson.data);
      }

      //Fetch Meter Interface
      const meterInterfaceResp = await fetch(meterInterfaceUrl, { headers });
      const meterInterfaceJson = await meterInterfaceResp.json();
      if (meterInterfaceResp.ok && meterInterfaceJson.status && meterInterfaceJson.data) {
        setMeterInterface(meterInterfaceJson.data);
      }

      //Fetch Meter category
      const meterCategoryResp = await fetch(metercategoryUrl, { headers });
      const meterCategoryJson = await meterCategoryResp.json();
      if (meterCategoryResp.ok && meterCategoryJson.status && meterCategoryJson.data) {
        setMeterCategory(meterCategoryJson.data);
      }

      //Fetch Hes vendor

      const hesVendorResp = await fetch(hesVendorUrl, { headers });
      const hesVendorJson = await hesVendorResp.json();
      if (hesVendorResp.ok && hesVendorJson.status && hesVendorJson.data) {
        log.info("✅ HES Vendors loaded:", hesVendorJson.data);
        setHesVendor(hesVendorJson.data);
      }
    } catch (err) {
      log.error("Error fetching dropdown data", err);
    }
  };

  useEffect(() => {
    fetchDropdownData();
    if (data?.id) {
      fetchMeterMasterById(data.id);
      fetchAdditionalDetails(data.id);
    }
  }, [data]);


  /**
   * Handle form submission to update Meter Master.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    log.info("📨 Submitting Meter Master update...");
    try {
      const result = await updateMeterMaster();
      log.info("✅ Meter Master updated successfully:", result);
    } catch (err) {
      log.error("❌ Failed to update Meter Master:", err);
      alert("Failed to update Meter Master. Please check your input and try again.");
    }
  };


  const handleChangeMeteringMode = (e) => {
    setMode(e.target.value);
  };
  const handleChangeMeterStatus = (e) => {
    setMeterStatus(e.target.value);
  };

  const handleChangePaymentMode = (e) => {
    setPaymentMode(e.target.value);
  };

  function CustomInput({ value, onClick, placeholder }) {
    return (
      <div className="custom-date-input">
        <input
          type="text"
          value={value}
          onClick={onClick}
          placeholder={placeholder}
          readOnly
          style={{ width: "100%", paddingRight: "70px" }}
        />
        <FaRegCalendarAlt
          onClick={onClick}
          style={{
            position: "absolute",
            right: "30px",
            top: "50%",
            transform: "translateY(-50%)",
            cursor: "pointer",
            color: "#333",
          }}
        />
      </div>
    );
  }

  const payload = {
    id: data?.id || "", // keep the ID for update
    mtrNumber: meterNumber,
    mtrType: selectedMeterType,       // ✅ FLAT UUID
    protocolId: selectedProtocol,     // ✅ FLAT UUID
    mtrMake: selectedManufacturer,    // ✅ FLAT UUID
    mtrInterface: selectedMeterInterface, // ✅ FLAT UUID
    meterCategory: selectedMeterCategory, // ✅ FLAT UUID
    categoryType: categoryType,
    hesVendorId: selectedHesVendor,   // ✅ FLAT UUID
    autoBreakerAvailable: energized,
    meteringMode: mode,
    mtrAvailable: meterStatus,
    mtrInstalledDate: meterInstallationDate
      ? meterInstallationDate.toISOString().split("T")[0]
      : null,
    kvaRdg: kvaReading,
    kvahRdg: kvahReading,
    kwhRdg: kwhReading,
    paymentMode: paymemtMode,
    ctRatioNumerator: ctRatioNumerator,
    subscriptionNumber: subscriptionnumber,
    vtRatioNumerator: vtRationNumerator,
    ctRatioDenominator: ctRatioDenominator,
    vtRatioDenominator: vtRatioDenominator,
    relayStatus: relayStatus,
    mtrSlno: meterSerialNumber,
    touFlag: "1",
    modeInsertType: "M",
    multiplicationFactor: multiplicationFactor,
    loadProfileInterval: lpInterval,
    dPInterval: dpInterval,
    userId: "pratyusha",
  };

  const updateMeterMaster = async () => {
    try {
      const token = await fetchAccessToken();
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      log.info("✅ Sending corrected payload:", payload);

      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/updateMeterMaster",
        {
          method: "PUT",
          headers,
          body: JSON.stringify(payload),

        },

      );
      log.info("📦 Update payload:", JSON.stringify(payload, null, 2));

      if (!response.ok) {
        throw new Error("❌ Failed to update meter master");
      }

      const result = await response.json();
      log.info("✅ Update successful:", result);
      onCancel();

    } catch (err) {
      log.error("❌ Error updating meter master:", err);
      throw err;
    }
  };


  const fetchAdditionalDetails = async (id) => {
    setLoadingDetails(true);
    setErrorDetails(null);
    try {
      const token = await fetchAccessToken();
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const response = await fetch(`/api/server2/AMI-0.0.1/MC/getMeterMasterDetailsById?id=${id}`, {
        method: "GET",
        headers,
      });

      if (!response.ok) {
        throw new Error("Failed to fetch Meter Master details");
      }

      const result = await response.json();
      log.info("Fetched Additional Details:", result);

      if (result.status && result.data) {
        setAdditionalDetails(result.data);
      } else {
        setAdditionalDetails([]);
      }
    } catch (err) {
      log.error("Error fetching additional details:", err);
      setErrorDetails(err.message);
    } finally {
      setLoadingDetails(false);
    }
  };



  /**
   * Fetch existing Meter Master by ID and set form fields.
   */
  const fetchMeterMasterById = async (id) => {
    try {
      const token = await fetchAccessToken();
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const response = await fetch(`/api/server2/AMI-0.0.1/MC/getMeterMasterById?id=${id}`, {
        method: "GET",
        headers,
      });

      if (!response.ok) {
        throw new Error("Failed to fetch Meter Master by ID");
      }

      const result = await response.json();
      log.info("Fetched Meter Master:", result);

      if (result.status && result.data) {
        const data = result.data;

        setMeterNumber(data.mtrNumber || "");
        setSelectedMeterType(data.meterTypeM?.id || "");
        setSelectedManufacturer(data.meterMakeM?.meterManufacturer || "");
        setSelectedProtocol(data.meterProtocol?.id || "");
        setSelectedMeterInterface(data.meterInterface?.id || "");
        setMultiplicationFactor(data.mf || "");
        setSelectedMeterCategory(data.meterCategoryM?.id || "");
        setMeterSerialNumber(data.mtrSlno || "");
        setRelayStatus(data.relayStatus?.toString() || "");
        setEnergized(data.autoBreakerAvailable?.toString() || "");
        setMode(data.meteringMode || "");
        setMeterStatus(data.mtrAvailable || "");
        setMeterInstallationDate(data.mtrInstalledDate ? new Date(data.mtrInstalledDate) : null);
        setKvaReading(data.kvaRdg || "");
        setKwhReading(data.kwhRdg || "");
        setKvahReading(data.kvahRdg || "");
        setPaymentMode(data.paymentMode || "");
        setCtRatioNumerator(data.ctRatioNumerator || "");
        setSubscriptionNumber(data.subscriptionNumber || "");
        setVtRatioNumerator(data.vtRatioNumerator || "");
        setCtRatioDenominator(data.ctRatioDenominator || "");
        setVtRatioDenominator(data.vtRatioDenominator || "");
        setLpInterval(data.loadprofileInterval || "");
        setDpInterval(data.dPInterval || "");
        //setSelectedHesVendor(data.hesVendorM?.id || "");
        setCategoryType(data.categoryType || "");
        log.info("Setting selected HES vendor ID:", data.mtrEntryType?.id);
        setSelectedHesVendor(data.mtrEntryType || "");


        log.info("Form state set with fetched data.");
      }
    } catch (err) {
      log.error("Error fetching Meter Master by ID:", err);
    }
  };

  return (
    <Container>

      <Form onSubmit={handleSubmit}>
        <Row>
          <Col md={6}>
            <Form.Group controlId="meterNumber">
              <Form.Label> <span className="text-danger">*</span> Meter Number</Form.Label>
              <Form.Control
                type="text"
                placeholder="Meter Number"
                value={meterNumber}
                disabled
                onChange={(e) => setMeterNumber(e.target.value)}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="meterType">
              <Form.Label> <span className="text-danger">*</span> Meter Type</Form.Label>
              <Form.Control
                as="select"
                value={selectedMeterType}
                onChange={(e) => setSelectedMeterType(e.target.value)}
              >
                <option value="">- Select -</option>
                {meterTypes.map((type) => (
                  <option key={type.id}
                    value={type.id}>
                    {type.type}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="meterManufacturer">
              <Form.Label> <span className="text-danger">*</span> Meter Manufacturer</Form.Label>
              <Form.Control
                as="select"
                value={selectedManufacturer}
                onChange={(e) => setSelectedManufacturer(e.target.value)}
              >
                <option value="">- Select -</option>
                {meterManufacturers.map((m) => (
                  <option
                    key={m.MeterManfacuturerId}
                    value={m.MeterManfacuturerId}
                  >
                    {m.MeterManfacuturer}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="meterProtocol">
              <Form.Label> <span className="text-danger">*</span> Meter Protocol</Form.Label>
              <Form.Control
                as="select"
                value={selectedProtocol}
                onChange={(e) => setSelectedProtocol(e.target.value)}
              >
                <option value="">- Select -</option>
                {protocols.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.protocolName}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="meterInterface">
              <Form.Label> <span className="text-danger">*</span> Meter Interface</Form.Label>
              <Form.Control
                as="select"
                value={selectedMeterInterface}
                onChange={(e) => setSelectedMeterInterface(e.target.value)}
              >
                <option value="">- Select -</option>
                {meterInterface.map((i) => (
                  <option key={i.id}
                    value={i.id}>
                    {i.protocolName}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="multiplicationFactor">
              <Form.Label>  Multiplication Factor</Form.Label>
              <Form.Control
                type="text"
                placeholder="Multiplication Factor"
                value={multiplicationFactor}
                onChange={(e) => setMultiplicationFactor(e.target.value)}
              />
            </Form.Group>
          </Col>


          <Col md={6}>
            <Form.Group controlId="meterCategory">
              <Form.Label> <span className="text-danger">*</span> Meter category</Form.Label>
              <Form.Control
                as="select"
                value={selectedMeterCategory}
                onChange={(e) => setSelectedMeterCategory(e.target.value)}
              >
                <option value="">- Select -</option>
                {meterCategory.map((c) => (
                  <option key={c.id}
                    value={c.id}>
                    {c.catName}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>


          <Col md={6}>
            <Form.Group controlId="categoryType">
              <Form.Label> Category Type </Form.Label>
              <Form.Control
                type="text"
                placeholder="Category Type"
                value={categoryType}
                onChange={(e) => setCategoryType(e.target.value)}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="meterSerialNumber">
              <Form.Label>  Meter Serial Number</Form.Label>
              <Form.Control
                type="text"
                placeholder="Meter Serial Number"
                value={meterSerialNumber}
                onChange={(e) => setMeterSerialNumber(e.target.value)}
              />
            </Form.Group>
          </Col>


          <Col xs={6}>
            <Form.Group>
              <Form.Label>
                Relay Status
              </Form.Label>
              <div>
                <Form.Check
                  inline
                  type="radio"
                  label="Enable"
                  name="Relay-Status"
                  value="1"
                  checked={relayStatus === "1"}
                  onChange={(e) => setRelayStatus(e.target.value)}
                />

                <Form.Check
                  inline
                  type="radio"
                  label="Disable"
                  name="Relay-Status"
                  value="0"
                  checked={relayStatus === "0"}
                  onChange={(e) => setRelayStatus(e.target.value)}
                />
              </div>
            </Form.Group>
          </Col>

          <Col xs={6}>
            <Form.Group>
              <Form.Label>
                Energized
              </Form.Label>
              <div>
                <Form.Check
                  inline
                  type="radio"
                  label="Yes"
                  name="energized"
                  value="1"
                  checked={energized === "1"}
                  onChange={(e) => setEnergized(e.target.value)}
                />

                <Form.Check
                  inline
                  type="radio"
                  label="No"
                  name="energized"
                  value="0"
                  checked={energized === "0"}
                  onChange={(e) => setEnergized(e.target.value)}
                />
              </div>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="meteringMode">
              <Form.Label> <span className="text-danger">*</span> Metering Mode</Form.Label>
              <Form.Control
                as="select"
                value={mode}
                onChange={handleChangeMeteringMode}
              >
                <option value="">- Select -</option>
                {Object.values(MeteringMode).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="meterStatus">
              <Form.Label> <span className="text-danger">*</span> Meter Status</Form.Label>
              <Form.Control
                as="select"
                value={meterStatus}
                onChange={handleChangeMeterStatus}
              >
                <option value="">- Select -</option>
                {Object.values(MeterStatus).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>
          <Col md={6}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <label> <span className="text-danger">*</span> Meter Installation Date</label>
              <div className="datepicker-wrapper">
                <DatePicker
                  selected={meterInstallationDate}
                  onChange={(d) => setMeterInstallationDate(d)}
                  dateFormat="yyyy-MM-dd"
                  placeholderText="YYYY-MM-DD"
                  maxDate={new Date()}
                  isClearable
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                  style={{ paddingRight: "50px" }}
                  customInput={<CustomInput placeholder="YYYY-MM-DD" />}
                />

              </div>
            </div>
          </Col>


          <Col md={6}>
            <Form.Group controlId="kvaReading">
              <Form.Label>  KVA Reading</Form.Label>
              <Form.Control
                type="text"
                placeholder="KVA Reading"
                value={kvaReading}
                onChange={(e) => setKvaReading(e.target.value)}
              />
            </Form.Group>
          </Col>



          <Col md={6}>
            <Form.Group controlId="kwhReading">
              <Form.Label>  KWH Reading</Form.Label>
              <Form.Control
                type="text"
                placeholder="KWH Reading"
                value={kwhReading}
                onChange={(e) => setKwhReading(e.target.value)}
              />
            </Form.Group>
          </Col>


          <Col md={6}>
            <Form.Group controlId="kvahReading">
              <Form.Label>  KVA Reading</Form.Label>
              <Form.Control
                type="text"
                placeholder="KVAH Reading"
                value={kvahReading}
                onChange={(e) => setKvahReading(e.target.value)}
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="paymemtMode">
              <Form.Label> <span className="text-danger">*</span> Payment Mode</Form.Label>
              <Form.Control
                as="select"
                value={paymemtMode}
                onChange={handleChangePaymentMode}
              >
                <option value="">- Select -</option>
                {Object.values(PaymentMode).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="ctRatioNumerator">
              <Form.Label> CT Ratio Numerator </Form.Label>
              <Form.Control
                type="text"
                placeholder="CT Ratio Numerator"
                value={ctRatioNumerator}
                onChange={(e) => setCtRatioNumerator(e.target.value)}
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="subscriptionnumber">
              <Form.Label> Subscription Number </Form.Label>
              <Form.Control
                type="text"
                placeholder="Subscription Number"
                value={subscriptionnumber}
                onChange={(e) => setSubscriptionNumber(e.target.value)}
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="vtRationNumerator">
              <Form.Label> VT Ratio Numerator </Form.Label>
              <Form.Control
                type="text"
                placeholder="VT Ratio Numerator"
                value={vtRationNumerator}
                onChange={(e) => setVtRatioNumerator(e.target.value)}
              />
            </Form.Group>
          </Col>


          <Col md={6}>
            <Form.Group controlId="ctRatioDenominator">
              <Form.Label> VT Ratio Denominator </Form.Label>
              <Form.Control
                type="text"
                placeholder="CT Ratio Denominator"
                value={ctRatioDenominator}
                onChange={(e) => setCtRatioDenominator(e.target.value)}
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="vtRatioDenominator">
              <Form.Label> VT Ratio Denominator </Form.Label>
              <Form.Control
                type="text"
                placeholder="VT Ratio Denominator"
                value={vtRatioDenominator}
                onChange={(e) => setVtRatioDenominator(e.target.value)}
              />
            </Form.Group>
          </Col>


          <Col md={6}>
            <Form.Group controlId="hesVendor">
              <Form.Label> <span className="text-danger">*</span> Hes vendor</Form.Label>
              <Form.Control
                as="select"
                value={selectedHesVendor}
                onChange={(e) => setSelectedHesVendor(e.target.value)}
              >
                <option value="">- Select -</option>
                {hesVendor.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.vendorName}
                  </option>
                ))}
              </Form.Control>

            </Form.Group>
          </Col>






          <Col md={6}>
            <Form.Group controlId="lpInterval">
              <Form.Label> <span className="text-danger">*</span> LP Interval (Minutes)</Form.Label>
              <Form.Control
                as="select"
                value={lpInterval}
                onChange={(e) => setLpInterval(e.target.value)}
              >
                <option value="">- Select -</option>
                <option value="15">15</option>
                <option value="30">30</option>
                <option value="45">45</option>
                <option value="60">60</option>
              </Form.Control>
            </Form.Group>
          </Col>


          <Col md={6}>
            <Form.Group controlId="dpInterval">
              <Form.Label> <span className="text-danger">*</span> DP Interval (Minutes)</Form.Label>
              <Form.Control
                as="select"
                value={dpInterval}
                onChange={(e) => setDpInterval(e.target.value)}
              >
                <option value="">- Select -</option>
                <option value="15">15</option>
                <option value="30">30</option>
                <option value="45">45</option>
                <option value="60">60</option>
              </Form.Control>
            </Form.Group>
          </Col>
        </Row>



        <h5 className="mt-5">Additional Details</h5>

        {loadingDetails && <Spinner animation="border" />}

        {errorDetails && <Alert variant="danger">{errorDetails}</Alert>}

        {!loadingDetails && !errorDetails && additionalDetails.length > 0 && (
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Attribute Name</th>
                <th>Attribute Value</th>
              </tr>
            </thead>
            <tbody>
              {additionalDetails.map((detail, index) => (
                <tr key={index}>
                  <td>{detail.AttributeName}</td>
                  <td>{detail.AttributeValue}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}

        {!loadingDetails && !errorDetails && additionalDetails.length === 0 && (
          <p>No additional details found.</p>
        )}


        <Button variant="primary" type="submit" className="mt-3">
          Update
        </Button>
        <Button variant="secondary" onClick={onCancel} className="mt-3 ms-2">
          Cancel
        </Button>

      </Form>

    </Container>
  );

};

export default MeterMasterUpdate;
