import { useState, useEffect } from "react";
import { Form, Col, Button, Container, Row } from "react-bootstrap";
import { MeteringMode, MeterStatus, PaymentMode } from "./Enums/Enums";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FaRegCalendarAlt } from "react-icons/fa";
import "../../../CMDS/CMDS.css";

const CreateMeterMaster = ({ onCancel }) => {
  const [meterNumber, setMeterNumber] = useState("");
  const [meterTypes, setMeterTypes] = useState([]);
  const [meterManufacturers, setMeterManufacturers] = useState([]);
  const [protocols, setProtocols] = useState([]);
  const [meterInterface, setMeterInterface] = useState([]);
  const [meterCategory, setMeterCategory] = useState([]);
  const [hesVendor, setHesVendor] = useState([]);

  const [selectedMeterType, setSelectedMeterType] = useState("");
  const [selectedManufacturer, setSelectedManufacturer] = useState("");
  const [selectedProtocol, setSelectedProtocol] = useState("");
  const [selectedMeterInterface, setSelectedMeterInterface] = useState("");
  const [selectedMeterCategory, setSelectedMeterCategory] = useState("");
  const [selectedHesVendor, setSelectedHesVendor] = useState("");

  const [multiplicationFactor, setMultiplicationFactor] = useState("");
  const [meterSerialNumber, setMeterSerialNumber] = useState("");
  const [relayStatus, setRelayStatus] = useState("");
  const [energized, setEnergized] = useState("");
  const [mode, setMode] = useState("");
  const [meterStatus, setMeterStatus] = useState("");
  const [meterInstallationDate, setMeterInstallationDate] = useState(null);
  const [kvaReading, setKvaReading] = useState("");
  const [kwhReading, setKwhReading] = useState("");
  const [kvahReading, setKvahReading] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [ctRatioNumerator, setCtRatioNumerator] = useState("");
  const [ctRatioDenominator, setCtRatioDenominator] = useState("");
  const [vtRationNumerator, setVtRatioNumerator] = useState("");
  const [vtRatioDenominator, setVtRatioDenominator] = useState("");
  const [lpInterval, setLpInterval] = useState("");
  const [dpInterval, setDpInterval] = useState("");
  const [subscriptionNumber, setSubscriptionNumber] = useState("");
    const [error, setError] = useState("");
  const log = {
    info: console.log.bind(console, "[MeterMasterCreate]"),
    error: console.error.bind(console, "[MeterMasterCreate]"),
  };

  const tokenUrl = "/api/server3/AMI-0.0.1/oauth/token";
  const meterManufacturerUrl = "/api/server2/AMI-0.0.1/MC/findAllMeterMakeWithMeterManfacturer";
  const meterTypeUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterTypeDetails";
  const protocolUrl = "/api/server2/AMI-0.0.1/MC/getAllProtocolDetails";
  const meterInterfaceUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterInterfacedetails";
  const metercategoryUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterCategoryMDetails";
  const hesVendorUrl = "/api/server2/AMI-0.0.1/MC/getAllHesVendorMDetails";

  const fetchAccessToken = async () => {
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
    const tokenData = await tokenResponse.json();
    return tokenData.access_token;
  };

  const fetchDropdownData = async () => {
    try {
      const token = await fetchAccessToken();
      const headers = { Authorization: `Bearer ${token}` };
      const typeResp = await fetch(meterTypeUrl, { headers });
      const manufResp = await fetch(meterManufacturerUrl, { headers });
      const protocolResp = await fetch(protocolUrl, { headers });
      const interfaceResp = await fetch(meterInterfaceUrl, { headers });
      const categoryResp = await fetch(metercategoryUrl, { headers });
      const hesVendorResp = await fetch(hesVendorUrl, { headers });

      const [types, manufacturers, protocols, interfaces, categories, hesVendors] =
        await Promise.all([
          typeResp.json(),
          manufResp.json(),
          protocolResp.json(),
          interfaceResp.json(),
          categoryResp.json(),
          hesVendorResp.json(),
        ]);

      setMeterTypes(types.data || []);
      setMeterManufacturers(manufacturers.data || []);
      setProtocols(protocols.data || []);
      setMeterInterface(interfaces.data || []);
      setMeterCategory(categories.data || []);
      setHesVendor(hesVendors.data || []);
    } catch (err) {
      log.error("Dropdown fetch failed", err);
    }
  };

  useEffect(() => {
    fetchDropdownData();
  }, []);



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
      <div className="custom-date-input-wrapper">
        <input
          type="text"
          value={value}
          onClick={onClick}
          placeholder={placeholder}
          readOnly
          className="custom-date-input"
        />
        <FaRegCalendarAlt
          onClick={onClick}
          className="custom-calendar-icon"
        />
      </div>

    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      mtrNumber: meterNumber,
      mtrType: selectedMeterType,
      protocolId: selectedProtocol,
      mtrMake: selectedManufacturer,
      mtrInterface: selectedMeterInterface,
      meterCategory: selectedMeterCategory,
      hesVendorId: selectedHesVendor,
      autoBreakerAvailable: energized,
      meteringMode: mode,
      mtrAvailable: meterStatus,
      mtrInstalledDate: meterInstallationDate
        ? meterInstallationDate.toISOString().split("T")[0]
        : "",
      kvaRdg: kvaReading,
      kvahRdg: kvahReading,
      kwhRdg: kwhReading,
      paymentMode: paymentMode,
      ctRatioNumerator: ctRatioNumerator,
      ctRatioDenominator: ctRatioDenominator,
      vtRatioNumerator: vtRationNumerator,
      vtRatioDenominator: vtRatioDenominator,
      relayStatus: relayStatus,
      mtrSlno: meterSerialNumber,
      multiplicationFactor: multiplicationFactor,
      loadProfileInterval: lpInterval,
      dPInterval: dpInterval,
      subscriptionNumber: subscriptionNumber,
      touFlag: "1",
      modeInsertType: "I",
      serviceType: "",
      fieldMtrAvailable: "",
      userId: "pratyusha",
    };
    log.info("Payload :", payload);
    try {
      const token = await fetchAccessToken();
      const response = await fetch(
        "/api/server2/AMI-0.0.1/MC/saveMeterMaster",
        {
          method: "POST",
          headers: {
            'Content-Type': "application/json",
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(payload),

        }

      );
      if (!response.ok) throw new Error("Save failed");
      const result = await response.json();
      log.info("Meter Master saved:", result);
      onCancel();
    } catch (err) {
      log.error("Error saving:", err);
      alert("Failed to save Meter Master");
    }
  };


  // Add this function inside your component:
  const checkMeterNumberExists = async (number) => {
    if (!number) return;

    try {
      const token = await fetchAccessToken();
      const response = await fetch(
        `/api/server2/AMI-0.0.1/MC/getMeterMasterByMeterNumber?meterNo=${encodeURIComponent(number)}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (data && data.data && data.data.length > 0) {
        alert(`Meter number "${number}" already exists.`);
        setMeterNumber("");
      }
    } catch (err) {
      log.error("Failed to check meter number:", err);
    }
  };


  return (
    <Container fluid className="p-1 text-align-center">

      <h4>Create Meter Master</h4>

      <Form  onSubmit={handleSubmit}>
        <Form  className="m-1 ml-2">
        <Row>
          <Col md={4}>
            <Form.Group>
              <Form.Label className="fw-bold" >Meter Number</Form.Label>
              <Form.Control
                value={meterNumber}
                onChange={(e) => setMeterNumber(e.target.value)}
                onBlur={() => checkMeterNumberExists(meterNumber)}  
              />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group controlId="meterType">
              <Form.Label className="fw-bold"> <span className="text-danger">*</span> Meter Type</Form.Label>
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


          <Col md={4}>
            <Form.Group controlId="meterManufacturer">
              <Form.Label className="fw-bold"> <span className="text-danger">*</span> Meter Manufacturer</Form.Label>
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

          <Col md={4}>
            <Form.Group controlId="meterProtocol">
              <Form.Label className="fw-bold"> <span className="text-danger">*</span> Meter Protocol</Form.Label>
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

          <Col md={4}>
            <Form.Group controlId="meterInterface">
              <Form.Label className="fw-bold"> <span className="text-danger">*</span> Meter Interface</Form.Label>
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

          <Col md={4}>
            <Form.Group controlId="multiplicationFactor">
              <Form.Label className="fw-bold">  Multiplication Factor</Form.Label>
              <Form.Control
                type="text"
                placeholder="Multiplication Factor"
                value={multiplicationFactor}
                onChange={(e) => setMultiplicationFactor(e.target.value)}
              />
            </Form.Group>
          </Col>


          <Col md={4}>
            <Form.Group controlId="meterCategory">
              <Form.Label className="fw-bold"> <span className="text-danger">*</span> Meter category</Form.Label>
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

          <Col md={4}>
            <Form.Group controlId="meterSerialNumber">
              <Form.Label className="fw-bold">  Meter Serial Number</Form.Label>
              <Form.Control
                type="text"
                placeholder="Meter Serial Number"
                value={meterSerialNumber}
                onChange={(e) => setMeterSerialNumber(e.target.value)}
              />
            </Form.Group>
          </Col>


          <Col xs={4}>
            <Form.Group>
              <Form.Label className="fw-bold" >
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

          <Col xs={4}>
            <Form.Group>
              <Form.Label className="fw-bold">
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

          <Col md={4}>
            <Form.Group controlId="meteringMode">
              <Form.Label className="fw-bold" > <span className="text-danger">*</span> Metering Mode</Form.Label>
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

          <Col md={4}>
            <Form.Group controlId="meterStatus">
              <Form.Label className="fw-bold" > <span className="text-danger">*</span> Meter Status</Form.Label>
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
          <Col md={4}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <label className="fw-bold" > <span className="text-danger">*</span> Meter Installation Date</label>
              <div style={{ position: "relative", display: "inline-block", width: "100%" }}>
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


          <Col md={4}>
            <Form.Group controlId="kvaReading">
              <Form.Label className="fw-bold" >  KVA Reading</Form.Label>
              <Form.Control
                type="text"
                placeholder="KVA Reading"
                value={kvaReading}
                onChange={(e) => setKvaReading(e.target.value)}
              />
            </Form.Group>
          </Col>



          <Col md={4}>
            <Form.Group controlId="kwhReading">
              <Form.Label className="fw-bold" >  KWH Reading</Form.Label>
              <Form.Control
                type="text"
                placeholder="KWH Reading"
                value={kwhReading}
                onChange={(e) => setKwhReading(e.target.value)}
              />
            </Form.Group>
          </Col>


          <Col md={4}>
            <Form.Group controlId="kvahReading">
              <Form.Label className="fw-bold" >  KVA Reading</Form.Label>
              <Form.Control
                type="text"
                placeholder="KVAH Reading"
                value={kvahReading}
                onChange={(e) => setKvahReading(e.target.value)}
              />
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group controlId="paymemtMode">
              <Form.Label className="fw-bold" > <span className="text-danger">*</span> Payment Mode</Form.Label>
              <Form.Control
                as="select"
                value={paymentMode}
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

          <Col md={4}>
            <Form.Group controlId="ctRatioNumerator">
              <Form.Label className="fw-bold" > CT Ratio Numerator </Form.Label>
              <Form.Control
                type="text"
                placeholder="CT Ratio Numerator"
                value={ctRatioNumerator}
                onChange={(e) => setCtRatioNumerator(e.target.value)}
              />
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group controlId="subscriptionnumber">
              <Form.Label className="fw-bold" > Subscription Number </Form.Label>
              <Form.Control
                type="text"
                placeholder="Subscription Number"
                value={subscriptionNumber}
                onChange={(e) => setSubscriptionNumber(e.target.value)}
              />
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group controlId="vtRationNumerator">
              <Form.Label className="fw-bold" > VT Ratio Numerator </Form.Label>
              <Form.Control
                type="text"
                placeholder="VT Ratio Numerator"
                value={vtRatioDenominator}
                onChange={(e) => setVtRatioNumerator(e.target.value)}
              />
            </Form.Group>
          </Col>


          <Col md={4}>
            <Form.Group controlId="ctRatioDenominator">
              <Form.Label className="fw-bold" > VT Ratio Denominator </Form.Label>
              <Form.Control
                type="text"
                placeholder="CT Ratio Denominator"
                value={ctRatioDenominator}
                onChange={(e) => setCtRatioDenominator(e.target.value)}
              />
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group controlId="vtRatioDenominator">
              <Form.Label className="fw-bold" > VT Ratio Denominator </Form.Label>
              <Form.Control
                type="text"
                placeholder="VT Ratio Denominator"
                value={vtRatioDenominator}
                onChange={(e) => setVtRatioDenominator(e.target.value)}
              />
            </Form.Group>
          </Col>


          <Col md={4}>
            <Form.Group controlId="hesVendor">
              <Form.Label className="fw-bold" > <span className="text-danger">*</span> Hes vendor</Form.Label>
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

          <Col md={4}>
            <Form.Group controlId="lpInterval">
              <Form.Label className="fw-bold">  <span className="text-danger">*</span> LP Interval (Minutes)</Form.Label>
              <Form.Control
                as="select"
                value={lpInterval}
                onChange={(e) => setLpInterval(e.target.value)}
              >
                <option value="">- Select -</option>
                <option value="15">15</option>
                <option value="30">40</option>
                <option value="45">45</option>
                <option value="60">60</option>
              </Form.Control>
            </Form.Group>
          </Col>


          <Col md={4}>
            <Form.Group controlId="dpInterval">
              <Form.Label className="fw-bold" > <span className="text-danger">*</span> DP Interval (Minutes)</Form.Label>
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
       

         {meterNumber && selectedMeterType && selectedManufacturer && selectedProtocol &&
 selectedMeterInterface && selectedMeterCategory && selectedHesVendor &&
 paymentMode && meterInstallationDate && meterStatus && mode && !error ? (
  <Row className="m-1">
    <Col className="spaced-flex-start">
      <button
        type="submit"
        className="submit-button"
        onClick={handleSubmit}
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
      </Form>
    </Container>
  );
};

export default CreateMeterMaster;
