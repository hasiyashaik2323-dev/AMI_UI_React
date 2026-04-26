import { Fragment, useEffect, useState } from "react";
import { Container, Form, Button, Row, Col, Alert } from "react-bootstrap";
import "../../../CMDS/CMDS.css";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import { Input, Select } from "antd";
import { DatePicker } from "antd";
import OfficeComponent from "../../Office";


const CreateConsumer = ({ onCancel }) => {
    const [consumerName, setConsumerName] = useState("");
    const [address, setAddress] = useState("");
    const [mobileNumber, setMobileNumber] = useState("");
    const [email, setEmailNumber] = useState("");
    const [consumerNumber, setConsumerNumber] = useState("");
    const [meterNumber, setMeterNumber] = useState("");
    const [meterNumberOptions, setMeterNumberOptions] = useState([]);
    const [consumerType, setConsumerType] = useState("");
    const [loadUnit, setLoadUnit] = useState("");
    const [categoryName, setCategoryName] = useState("");
    const [categoryNameOptions, setCategoryNameOptions] = useState([]);
    const [subCategoryName, setSubCategoryName] = useState("");
    const [subCategoryNameOptions, setSubCategoryNameOptions] = useState([]);
    const [contractedLoad, setcontractedLoad] = useState("");
    const [installationDate, setInstallationDate] = useState(null);
    const [effectiveDate, setEffectiveDate] = useState(null);
    const [billGroup, setBillGroup] = useState("");
    const [billGroupOptins, setBillGroupOptions] = useState([])
    const [billCycle, setBillCycle] = useState("");
    const [billSchedule, setBillSchedule] = useState("");
    const [consumerStatus, setConsumerStatus] = useState("");
    const [commissionningDate, setCommissionningDate] = useState(null);
    const [supplyReleaseDate, setSupplyReleaseDate] = useState(null);
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [selectedOffice, setSelectedOffice] = useState(null); // State to hold selected office
    const [substation, setSubstation] = useState("");
    const [subStationOptions, setSubStationOptions] = useState([]);
    const [feeder, setFeeder] = useState("");
    const [feederOptions, setFeederOptions] = useState([]);
    const [dtr, setDtr] = useState("");
    const [dtrOptions, setDtrOptions] = useState([]);
 const [disconnApplicable, setDisconnApplicable] = useState(1); // default Yes

   const[substationTextName,setsubstationTextName]=useState([]);
   const[feederTextName,setFeederTextName]=useState([]);
   const[dtrTextName,setDtrTextName]=useState([]);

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
    useEffect(() => {
        fetchAccessToken();
    }, []);



    // 🔹 Fetch Makes
    const fetchFieldDeviceMakes = async (token) => {
        try {
            const res = await fetch(
                "/api/server2/AMI-0.0.1/MC/findByCategoryTypeAndMtrAvailableNotInNative?categoryType=C&meterAvailable=I",
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (!res.ok) throw new Error("Failed to fetch Meter Numbers");
            const data = await res.json();
            setMeterNumberOptions(data.data || []);
        } catch (err) {
            console.error("Fetch makes error:", err.message);
            setError("Failed to load Meter Numbers");
        }
    };

    // 🔹 Fetch categoryNames
    const getAllCategoryTypeDetails = async (token) => {
        try {
            const res = await fetch(
                "/api/server2/AMI-0.0.1/MC/getAllCategoryTypeDetails",
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (!res.ok) throw new Error("Failed to fetch Category Type Details");
            const data = await res.json();
            setCategoryNameOptions(data.data || []);
        } catch (err) {
            console.error("Fetch Category Type:", err.message);
            setError("Failed to Category Type Details");
        }
    };

    // 🔹 Fetch Sub Category Names based on Category Name
    const fetchSubCategoryNames = async (categoryName, token) => {
        try {
            const res = await fetch(
                `/api/server2/AMI-0.0.1/MC/getCategoryMasterDetailsByCategoryTypeMasterId?categoryTypeMasterId=${categoryName}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch Sub Category Names");
            const data = await res.json();
            setSubCategoryNameOptions(data.data || []);
        }
        catch (err) {
            console.error("Fetch Sub Category Names error:", err.message);
            setError("Failed to load Sub Category Names");
        }
    };

    //consumer group Names

    const fetchConsumerGroup = async (token) => {
        try {
            const res = await fetch(
                `/api/server2/AMI-0.0.1/MC/getConsumerGroupMDetails`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch Bill Group Names");
            const data = await res.json();
            setBillGroupOptions(data.data || []);
        }
        catch (err) {
            console.error("Fetch Bill Group Names error:", err.message);
            setError("Failed to  Bill Group Names");
        }
    };

    // Fetch Substation based on selected office
    const fetchSubstations = async (token) => {
        try {
            const res = await fetch(
                `/api/server2/AMI-0.0.1/MC/getAllSubstationsByOfficeId`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch Substations");
            const data = await res.json();
            setSubStationOptions(data.data || []);
        }
        catch (err) {
            console.error("Fetch Substations error:", err.message);
            setError("Failed to Substations");
        }
    };

    // Fetch Feeder based on selected Substation
    const fetchFeeders = async (substation, token) => {
        try {
            const res = await fetch(
                `/api/server2/AMI-0.0.1/MC/getAllFeederdetailsByParentId?parentId=${substation}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch Feeders");
            const data = await res.json();
            setFeederOptions(data.data || []);
        }   
        catch (err) {
            console.error("Fetch Feeders error:", err.message);
            setError("Failed to Fetch Feeders");
        }   
    };

    // 🔹 useEffect to fetch dependent data when accessToken, categoryName or substation changes
     
 const fetchDtrs = async (feeder, token) => {
        try {
            const res = await fetch(
                `/api/server2/AMI-0.0.1/MC/getAllDtrdetailsByParentId?parentId=${feeder}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch DTRS");
            const data = await res.json();
            setDtrOptions(data.data || []);
        }   
        catch (err) {
            console.error("Fetch DTRs error:", err.message);
            setError("Failed to Fetch DTR");
        }
    };

    const fetchTextNames = async(value) =>{
         try {
            console.log(accessToken);
            console.log(value);
            const res = await fetch(
                `/api/server2/AMI-0.0.1/MC/getNetworkHierarchyById?id=${value}`,
                {
                    headers: { Authorization: `Bearer ${accessToken}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch text names");
            const data = await res.json();
            const datas = data.data;
            if(datas.networkTypeM.networkName === "SUBSTATION"){
                setsubstationTextName(datas.networkName || '');
            }
            if(datas.networkTypeM.networkName === "FEEDER"){
                setFeederTextName(datas.networkName || '');
            }
            if(datas.networkTypeM.networkName === "DTR"){
                setDtrTextName(datas.networkName || '');
            }
        }   
        catch (err) {
            console.error("Fetch text names error:", err.message);
            setError("Failed to Fetch text names");
        }
    };
       



    useEffect(() => {
        if (accessToken) {
            fetchFieldDeviceMakes(accessToken);
            getAllCategoryTypeDetails(accessToken);
            fetchSubCategoryNames(categoryName, accessToken);
            fetchConsumerGroup(accessToken);
            fetchSubstations(accessToken);
            if (substation) {
                fetchFeeders(substation, accessToken);
           }
            if (feeder) {
                fetchDtrs(feeder, accessToken);
           }    


        }
    }, [accessToken, categoryName, substation, feeder]);




   const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
        const payload = {
            accountNo: consumerNumber,
            accountStatus: consumerStatus,
            address: address,
            agreementDate: installationDate ? installationDate.format("YYYY-MM-DD") : null,
            billCycle: billCycle,
            billGroup: billGroup,
            billSchedule: billSchedule,
            categoryId: subCategoryName,   // Based on your mapping
            commissionDate: commissionningDate ? commissionningDate.format("YYYY-MM-DD") : null,
            connectedLoad: contractedLoad,
            consType: consumerType,
            consumerStatus: consumerStatus,
            contractedLoad: contractedLoad,
            disconnApplicable: disconnApplicable, // If applicable, else remove
            effectiveDate: effectiveDate ? effectiveDate.format("YYYY-MM-DD") : null,
            email: email,
            installationDate: installationDate ? installationDate.format("YYYY-MM-DD") : null,
            latitude: latitude,
            loadUnit: loadUnit,
            longitude: longitude,
            meterId: meterNumber,
            mobile: mobileNumber,
            name: consumerName,
            officeId: selectedOffice, // coming from OfficeComponent
            routeId: "", // If you have Route Code
            subcategoryId: subCategoryName,
            substationId: substation, // NETWORK_H (network hierarchy)
            suppReleaseDate: supplyReleaseDate ? supplyReleaseDate.format("YYYY-MM-DD") : null,
            userId: "admin", // Replace with logged-in userId if available
        };

        console.log("Saving payload:", payload);

        const res = await fetch(
            "/api/server2/AMI-0.0.1/MC/saveConsumerMaster",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify(payload),
            }
        );

        if (!res.ok) throw new Error("Failed to save consumer");
        const data = await res.json();
        console.log("Save Success:", data);

        if (onCancel) onCancel(); // Close the form after save
    } catch (err) {
        console.error("Save error:", err.message);
        setError("Failed to save consumer");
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
                    <h2 className="header-style"> Personal Details </h2>

                    <Row className="mb-3">
                        {/* 🔹 Consumer Name */}
                        <Col xs={4} style={{ marginBottom: "10px",marginTop:"10px" }}>
                            <FloatingFormItem label="Consumer Name" value={consumerName} required>
                                <Input
                                    value={consumerName}
                                    onChange={(e) => setConsumerName(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>

                        <Col xs={4} style={{ marginBottom: "10px" ,marginTop:"10px"}}>
                            <FloatingFormItem label="Address" value={address} required>
                                <Input
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>

                       <Col xs={4} style={{ marginBottom: "10px",marginTop:"10px" }}>
                            <FloatingFormItem label="Mobile Number" value={mobileNumber} required>
                                <Input
                                value={mobileNumber}
                                maxLength={10} // restricts to 10 characters
                                onChange={(e) => {
                                    const value = e.target.value;
                                    // allow only digits
                                    if (/^\d*$/.test(value)) {
                                    setMobileNumber(value);
                                    }
                                }}
                                //placeholder="Enter 10 digit mobile number"
                                />
                            </FloatingFormItem>
                            {/* Error message */}
                            {mobileNumber && mobileNumber.length !== 10 && (
                                <p style={{ color: "red", fontSize: "12px", marginTop: "5px" }}>
                                Mobile number must be 10 digits
                                </p>
                            )}
                            </Col>


                        <Col xs={4} style={{ marginBottom: "10px" }}>
                        <FloatingFormItem label="Email" value={email}>
                            <Input
                            value={email}
                            onChange={(e) => setEmailNumber(e.target.value)}
                            onBlur={() => {
                                if (
                                email &&
                                !/^([a-zA-Z0-9_.\-+])+@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/.test(email)
                                ) {
                                alert("Invalid Email Address");
                                setEmailNumber(""); // clear input
                                }
                            }}
                          //  placeholder="Enter email"
                            />
                        </FloatingFormItem>
                        </Col>


                        <Col xs={4} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Consumer Number" value={consumerNumber} required>
                                <Input
                                    value={consumerNumber}
                                    onChange={(e) => setConsumerNumber(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Meter Number" value={meterNumber} required>
                                <Select
                                    value={meterNumber}
                                    onChange={(value) => setMeterNumber(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">NA</Select.Option>
                                    {meterNumberOptions.map((t) => (
                                        <Select.Option key={t.id} value={t.id}>
                                            {t.MeterNumber}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </FloatingFormItem>
                        </Col>
                        <Col xs={4} style={{ marginBottom: "10px" }}>
                        <div>
                            <label style={{ fontWeight: "600", color: "#293846" }}>
                            <span className="text-danger">*</span> Disconn Applicable
                            </label>
                            <div style={{ display: "flex", gap: "20px", marginTop: "5px" }}>
                            <label>
                                <input
                                type="radio"
                                name="disconnApplicable"
                                value={1}
                                checked={disconnApplicable === 1}
                                onChange={() => setDisconnApplicable(1)}
                                />{" "}
                                Yes
                            </label>
                            <label>
                                <input
                                type="radio"
                                name="disconnApplicable"
                                value={0}
                                checked={disconnApplicable === 0}
                                onChange={() => setDisconnApplicable(0)}
                                />{" "}
                                No
                            </label>
                            </div>
                        </div>
                        </Col>

                        
                    </Row>


                                    {/* Service Details - Show only if meterNumber is selected */}
{meterNumber && (
  <>
                    <h2 className="header-style"> Service Details </h2>
                    <Row className="mb-3" >
                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Consumer Type" value={consumerType} required>
                                <Select
                                    value={consumerType || undefined}
                                    onChange={(value) => setConsumerType(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="CheckMeter">Check Meter</Select.Option>
                                    <Select.Option value="POST">POST</Select.Option>
                                    <Select.Option value="PRE">PRE</Select.Option>
                                    <Select.Option value="RE">RE</Select.Option>
                                    <Select.Option value="SubMeter">SubMeter</Select.Option>
                                </Select>
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Load Unit" value={loadUnit} required>
                                <Select
                                    value={loadUnit || undefined}
                                    onChange={(value) => setLoadUnit(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="HP">HP</Select.Option>
                                    <Select.Option value="kVA">kVA</Select.Option>
                                    <Select.Option value="kW">kW</Select.Option>

                                </Select>
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Contracted Load" value={contractedLoad}>
                                <Input
                                    value={contractedLoad}
                                    onChange={(e) => setcontractedLoad(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>


                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Category Name" value={categoryName} required>
                                <Select
                                    value={categoryName}
                                    onChange={(value) => setCategoryName(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">NA</Select.Option>
                                    {categoryNameOptions.map((t) => (
                                        <Select.Option key={t.Id} value={t.Id}>
                                            {t.CategoryType}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Sub Category Name" value={subCategoryName} required>
                                <Select
                                    value={subCategoryName}
                                    onChange={(value) => setSubCategoryName(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">NA</Select.Option>
                                    {subCategoryNameOptions.map((t) => (
                                        <Select.Option key={t.Id} value={t.Id}>
                                            {t.Code}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Installation Date" value={installationDate} required>
                                <DatePicker
                                    //showTime
                                    format="DD-MMM-YYYY "
                                    value={installationDate}
                                    onChange={(value) => setInstallationDate(value)}
                                    style={{ width: "100%" }}
                                />
                            </FloatingFormItem>
                        </Col>


                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Effective Date" value={effectiveDate} required>
                                <DatePicker
                                    //showTime
                                    format="DD-MMM-YYYY "
                                    value={effectiveDate}
                                    onChange={(value) => setEffectiveDate(value)}
                                    style={{ width: "100%" }}
                                />
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Bill Group" value={billGroup}>
                                <Select
                                    value={billGroup}
                                    onChange={(value) => setBillGroup(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="">NA</Select.Option>
                                    {billGroupOptins.map((t) => (
                                        <Select.Option key={t.GroupName} value={t.GroupName}>
                                            {t.GroupName}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Bill Cycle" value={billCycle} >
                                <Select
                                    value={billCycle || undefined}
                                    onChange={(value) => setBillCycle(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="1">MONTHLY</Select.Option>
                                    <Select.Option value="2">BI-MONTHLY</Select.Option>
                                </Select>
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Bill Schedule" value={billSchedule} >
                                <Select
                                    value={billSchedule || undefined}
                                    onChange={(value) => setBillSchedule(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="1">1</Select.Option>
                                    <Select.Option value="2">2</Select.Option>
                                    <Select.Option value="3">3</Select.Option>
                                    <Select.Option value="4">4</Select.Option>
                                    <Select.Option value="5">5</Select.Option>
                                    <Select.Option value="6">6</Select.Option>
                                    <Select.Option value="7">7</Select.Option>
                                    <Select.Option value="8">8</Select.Option>
                                    <Select.Option value="9">9</Select.Option>
                                    <Select.Option value="10">10</Select.Option>
                                    <Select.Option value="11">11</Select.Option>
                                    <Select.Option value="12">12</Select.Option>
                                    <Select.Option value="13">13</Select.Option>
                                    <Select.Option value="14">14</Select.Option>
                                    <Select.Option value="15">15</Select.Option>
                                    <Select.Option value="16">16</Select.Option>
                                    <Select.Option value="17">17</Select.Option>
                                    <Select.Option value="18">18</Select.Option>
                                    <Select.Option value="19">19</Select.Option>
                                    <Select.Option value="20">20</Select.Option>
                                    <Select.Option value="21">21</Select.Option>
                                    <Select.Option value="22">22</Select.Option>
                                    <Select.Option value="23">23</Select.Option>
                                    <Select.Option value="24">24</Select.Option>
                                    <Select.Option value="25">25</Select.Option>
                                    <Select.Option value="26">26</Select.Option>
                                    <Select.Option value="27">27</Select.Option>
                                    <Select.Option value="28">28</Select.Option>
                                    <Select.Option value="29">29</Select.Option>
                                    <Select.Option value="30">30</Select.Option>
                                    <Select.Option value="31">31</Select.Option>
                                </Select>
                            </FloatingFormItem>
                        </Col>


                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Consumer Status" value={consumerStatus} >
                                <Select
                                    value={consumerStatus || undefined}
                                    onChange={(value) => setConsumerStatus(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="L">Live</Select.Option>
                                    <Select.Option value="D">DisConnected</Select.Option>
                                    <Select.Option value="M">Move Out</Select.Option>
                                    <Select.Option value="PDC">PDC</Select.Option>
                                </Select>
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Commissionning Date" value={commissionningDate} required>
                                <DatePicker
                                    //showTime
                                    format="DD-MMM-YYYY "
                                    value={commissionningDate}
                                    onChange={(value) => setCommissionningDate(value)}
                                    style={{ width: "100%" }}
                                />
                            </FloatingFormItem>
                        </Col>


                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Supply Release Date" value={supplyReleaseDate} required>
                                <DatePicker
                                    //showTime
                                    format="DD-MMM-YYYY "
                                    value={supplyReleaseDate}
                                    onChange={(value) => setSupplyReleaseDate(value)}
                                    style={{ width: "100%" }}
                                />
                            </FloatingFormItem>
                        </Col>


                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Latitude" value={latitude} >
                                <Input
                                    value={latitude}
                                    onChange={(e) => setLatitude(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>



                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Longitude" value={longitude}>
                                <Input
                                    value={longitude}
                                    onChange={(e) => setLongitude(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>

                    </Row>
                    </>
)}


                    <h2 className="header-style"> Network Details </h2>
                    <Row className="mb-3" >
                        {/* Office Component */}
                        <OfficeComponent onOfficeSelect={handleOfficeSelect} />
                    </Row>

                    <Row className="mb-3" >
                                   <Col xs={3} style={{ marginBottom: "10px" }}>
                        <FloatingFormItem label="Substation" value={substation} required>
                            <Select
                            value={substation}
                            onChange={(value) => {
                                setSubstation(value);
                                fetchTextNames(value);
                                setFeeder('');

                            }}
                            style={{ width: "100%" }}
                            showSearch
                            placeholder="Select Substation"
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                                option?.children?.toLowerCase().includes(input.toLowerCase())
                            }
                            >
                            <Select.Option value="">NA</Select.Option>
                            {subStationOptions.map((t) => (
                                <Select.Option key={t.id} value={t.id}>
                                {t.networkCode}
                                </Select.Option>
                            ))}
                            </Select>
                        </FloatingFormItem>
                            </Col>



          <Col xs={3} style={{ marginBottom: "10px" }}>
                <FloatingFormItem label="Feeder" value={feeder} required>
                    <Select
                    value={feeder}
                    onChange={(value) =>{ 
                        setFeeder(value)
                        fetchTextNames(value);
                        setDtr('');
                    }}
                    style={{ width: "100%" }}
                    showSearch
                    placeholder="Select Feeder"
                    optionFilterProp="children"
                    filterOption={(input, option) =>
                        option?.children?.toLowerCase().includes(input.toLowerCase())
                    }
                    >
                    <Select.Option value="">NA</Select.Option>
                    {feederOptions.map((t) => (
                        <Select.Option key={t.id} value={t.id}>
                        {t.networkCode}
                        </Select.Option>
                    ))}
                    </Select>
                </FloatingFormItem>
                </Col>

                <Col xs={3} style={{ marginBottom: "10px" }}>
                <FloatingFormItem label="DTR" value={dtr} required>
                    <Select
                    value={dtr}
                    onChange={(value) => {
                        setDtr(value);
                        fetchTextNames(value);
                    }}
                    style={{ width: "100%" }}
                    showSearch
                    placeholder="Select DTR"
                    optionFilterProp="children"
                    filterOption={(input, option) =>
                        option?.children?.toLowerCase().includes(input.toLowerCase())
                    }
                    >
                    <Select.Option value="">NA</Select.Option>
                    {dtrOptions.map((t) => (
                        <Select.Option key={t.id} value={t.id}>
                        {t.networkCode}
                        </Select.Option>
                    ))}
                    </Select>
                </FloatingFormItem>
                </Col>
                    </Row>
                    
                    <Row>
                         <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Substation Name" value={substationTextName} >
                                <Input
                                    value={substationTextName}
                                    readOnly
                                    //onChange={(e) => setTextName(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>
                         <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Feeder Name" value={feederTextName} >
                                <Input
                                    value={feederTextName}
                                    //onChange={(e) => setTextName(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>
                         <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="DTR Name" value={dtrTextName} >
                                <Input
                                    value={dtrTextName }
                                   // onChange={(e) => setTextName(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>
                    </Row>

                    {consumerName && consumerNumber && consumerStatus && consumerType && mobileNumber && meterNumber
                    && categoryName && subCategoryName && substation && feeder && dtr && !error ? (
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
}
export default CreateConsumer;