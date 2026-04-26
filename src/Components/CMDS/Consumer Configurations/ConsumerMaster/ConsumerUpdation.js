import { Fragment, useEffect, useState } from "react";
import { Container, Form, Button, Row, Col, Alert } from "react-bootstrap";
import "../../../CMDS/CMDS.css";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";
import { Input, Select } from "antd";
import { DatePicker } from "antd";
import dayjs from "dayjs";


const ConsumerUpdate = ({ data, onCancel }) => {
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
    const [contractedLoad, setContractedLoad] = useState("");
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
    const [feeder, setFeeder] = useState("");
    const [feederOptions, setFeederOptions] = useState([]);
    const [dtr, setDtr] = useState("");
    const [dtrOptions, setDtrOptions] = useState([]);
    const [disconnApplicable, setDisconnApplicable] = useState(1); // default Yes
    const[showNewDetails,setShowNewDetails]=useState(false);

    const [substationTextName, setsubstationTextName] = useState([]);
    const [feederTextName, setFeederTextName] = useState([]);
    const [dtrTextName, setDtrTextName] = useState([]);

    const [network, setNetwork] = useState([]);
    const [office, setOffice] = useState([]);
    const [officeId, setOfficeId] = useState([]);


    //New meters
    const [consumerTypeNew, setConsumerTypeNew] = useState([]);
    const [meterNumberNew, setMeterNumberNew] = useState("");
    const [netMeter, setNetMeter] = useState([]);
    const [netMeterOptions, setNetMeterOptions] = useState([]);
    const [parentMeterOptions, setParentMeterOptions] = useState([]);
    const [contractedLoadNew, setContractedLoadNew] = useState("");
    const [resCapacity, setResCapacity] = useState([]);
    const [parentMeter, setParentMeter] = useState("");
    const [loadUnitNew, setLoadUnitNew] = useState("");
    const [categoryNameNew, setCategoryNameNew] = useState("");
    const [subCategoryNameNew, setSubCategoryNameNew] = useState("");
    const [installationDateNew, setInstallationDateNew] = useState(null);
    const [effectiveDateNew, setEffectiveDateNew] = useState(null);
    const [billGroupNew, setBillGroupNew] = useState("");
    const [billCycleNew, setBillCycleNew] = useState("");
    const [billScheduleNew, setBillScheduleNew] = useState("");
    const [consumerStatusNew, setConsumerStatusNew] = useState("");
    const [commissionningDateNew, setCommissionningDateNew] = useState(null);
    const [supplyReleaseDateNew, setSupplyReleaseDateNew] = useState(null);
    const [longitudeNew, setLongitudeNew] = useState("");
    const[latitudeNew,setLatitudeNew]=useState("");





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
        console.log(accessToken)
    }, []);

    useEffect(() => {
        if (!accessToken) return;

        const fetchConsumerDetails = async () => {
            try {
                // ✅ Fetch Consumer Details
                const res = await fetch(
                    `/api/server2/AMI-0.0.1/MC/getConsumerDeatilsByConsumerIdAndMeterId?consumerId=${data.id}&meterId=${data.MMID}`,
                    {
                        headers: { Authorization: `Bearer ${accessToken}` },
                    }
                );

                if (!res.ok) throw new Error("Failed to fetch consumer details");
                const result = await res.json();

                if (result?.status && result.data?.length > 0) {
                    const c = result.data[0];

                    setConsumerName(c.ConsumerName || "");
                    setAddress(c.Address || "");
                    setMobileNumber(c.Mobile || "");
                    setEmailNumber(c.Email || "");
                    setConsumerNumber(c.AccountNumber || "");
                    setConsumerType(c.ConsumerType || "");
                    setLoadUnit(c.LoadUnit || "");
                    setCategoryName(c.CategoryName || "");
                    setSubCategoryName(c.SubCategoryName || "");
                    setContractedLoad(c.ConnectedLoad || "");

                    // ✅ Dates (use dayjs for AntD DatePicker)
                    setInstallationDate(c.InstallationDate ? dayjs(c.InstallationDate) : null);
                    setEffectiveDate(c.EffectiveDate ? dayjs(c.EffectiveDate) : null);
                    setCommissionningDate(c.ComissioningDate ? dayjs(c.ComissioningDate) : null);
                    setSupplyReleaseDate(c.SupplyReleaseDate ? dayjs(c.SupplyReleaseDate) : null);

                    setBillGroup(c.BillGrp || "");
                    setBillCycle(c.BillCycle || "");
                    setBillSchedule(c.BillSchedule || "");
                    setConsumerStatus(c.ConsumerStatus || "");
                    setLatitude(c.Latitude || "");
                    setLongitude(c.Longitude || "");
                    setDisconnApplicable(c.DissconnApp === "1" ? 1 : 0);
                    setNetwork(c.SubstationName || "");
                }
            } catch (err) {
                console.error("Consumer details fetch error:", err.message);
                setError("Failed to fetch consumer details");
            }
        };

        const fetchMeterNumber = async () => {
            try {
                const res = await fetch(
                    `/api/server2/AMI-0.0.1/MC/getConsumerMeterdetails?consumerId=${data.id}&meterId=${data.MMID}`,
                    {
                        headers: { Authorization: `Bearer ${accessToken}` },
                    }
                );

                if (!res.ok) throw new Error("Failed to fetch meter number");
                const result = await res.json();

                if (result?.status && result.data?.length > 0) {
                    setMeterNumber(result.data[0].MeterNumber);
                }
            } catch (err) {
                console.error("Meter fetch error:", err.message);
                setError("Failed to fetch meter details");
            }
        };
        const fetchOffice = async () => {
            try {
                const res = await fetch(
                    `/api/server2/AMI-0.0.1/MC/getConsumerMasterOfficeById?id=0a2169b2-e5f6-45d2-82b9-7ab2c83504b2`,
                    {
                        headers: { Authorization: `Bearer ${accessToken}` },
                    }
                );

                if (!res.ok) throw new Error("Failed to fetch office details");
                const result = await res.json();

                if (result?.status && result.data?.length > 0) {
                    setOffice(result.data[0].officeName);
                    setOfficeId(result.data[0].officeId)
                }
            } catch (err) {
                console.error("office fetch error:", err.message);
                setError("Failed to fetch office details");
            }
        };


        fetchConsumerDetails();
        fetchMeterNumber();
        fetchOffice();
    }, [accessToken, data]);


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

    //Net meter
    const fetchNetMeters = async (token) => {
        try {
            const res = await fetch(
                `/api/server2/AMI-0.0.1/MC/getNetMeterForRe`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch Net Meters");
            const data = await res.json();
            setNetMeterOptions(data.data || []);
        }
        catch (err) {
            console.error("Fetch Bill Net Meters error:", err.message);
            setError("Failed to  Net Meters");
        }
    };

    const setDetails = async()=>{
        setShowNewDetails(true);
    }
    const fetchParentMeters = async (token, meterNumber, consumerNumber) => {
        try {
            const res = await fetch(
                `/api/server2/AMI-0.0.1/MC/getParentMetersList?MeterNo=${meterNumber}&accountNo=${consumerNumber}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (!res.ok) throw new Error("Failed to fetch Net Meters");
            const data = await res.json();
            setParentMeterOptions(data.data || []);
        }
        catch (err) {
            console.error("Fetch Bill Net Meters error:", err.message);
            setError("Failed to  Net Meter ");
        }
    };

    useEffect(() => {
        if (accessToken) {
            fetchFieldDeviceMakes(accessToken);
            getAllCategoryTypeDetails(accessToken);
            fetchSubCategoryNames(categoryName, accessToken);
            fetchConsumerGroup(accessToken);
            fetchNetMeters(accessToken);
            fetchParentMeters(accessToken, meterNumber, consumerNumber)

        }
    }, [accessToken, categoryName, substation, feeder, meterNumber, consumerNumber]);

    const updateConsumer = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {

      const payload = [{
        accountNo:consumerNumber,
        address:address,
        billCycle:billCycleNew,
        billgroup:billGroupNew,
        billSchedule:billScheduleNew,
        categoryId:subCategoryNameNew,
         commissionDate: commissionningDateNew ? commissionningDateNew.format("YYYY-MM-DD") : null,
         contractedLoad:contractedLoadNew,
         disconnApplicable:disconnApplicable,
         effectiveDate:effectiveDateNew,
         email:email,
         id:data.id,
         installationDate:installationDateNew,
         latitude:latitudeNew,
         loadUnit:loadUnitNew,
         longitude:longitudeNew,
         meterId:meterNumberNew,
         mobile:mobileNumber,
         name:consumerName,
         officeId:officeId,
         parentId:parentMeter,
         routeId:"",
         subcategoryId:subCategoryNameNew,
         substationId:network,
         suppReleaseDate:supplyReleaseDateNew,
         userId:'ADMIN'
      },
      {
        id:data.id,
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
            meterId: data.MMID,
            mobile: mobileNumber,
            name: consumerName,
            officeId: officeId, // coming from OfficeComponent
            routeId: "", // If you have Route Code
            subcategoryId: subCategoryName,
            substationId: network, // NETWORK_H (network hierarchy)
            suppReleaseDate: supplyReleaseDate ? supplyReleaseDate.format("YYYY-MM-DD") : null,
            userId: "admin", // Replace with logged-in userId if available

      }
];

      console.log("Update payload:", payload);
    console.log("accessToken:", accessToken);
      const response = await fetch(`/api/server2/AMI-0.0.1/MC/updateConsumerMaster`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update consumer category");
      }

      alert("Consumer Category updated successfully!");
      onCancel();
    } catch (err) {
      console.error("Update error:", err);
      setError(err.message || "Failed to update consumer category");
    } finally {
      setLoading(false);
    }


    };


    return (
        <Fragment>
            <Container fluid className="p-1">
                {error && (
                    <Alert variant="danger" onClose={() => setError(null)} dismissible>
                        {error}
                    </Alert>
                )}

                <Form onSubmit={updateConsumer} className="m-1 ml-2">
                    <h2 className="header-style"> Personal Details </h2>

                    <Row className="mb-3">
                        {/* 🔹 Consumer Name */}
                        <Col xs={4} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Consumer Name" value={consumerName} required>
                                <Input
                                    value={consumerName}
                                    onChange={(e) => setConsumerName(e.target.value)}
                                    readOnly
                                />

                            </FloatingFormItem>
                        </Col>

                        <Col xs={4} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Address" value={address} required>
                                <Input
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>

                        <Col xs={4} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Mobile Number" value={mobileNumber} required>
                                <Input
                                    value={mobileNumber}
                                    onChange={(e) => setMobileNumber(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>

                        <Col xs={4} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Email" value={email} required>
                                <Input
                                    value={email}
                                    onChange={(e) => setEmailNumber(e.target.value)}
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

                        <Col xs={4} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Meter Number" value={meterNumber} required>
                                <Input
                                    value={meterNumber}
                                    onChange={(e) => setMeterNumber(e.target.value)}
                                    readOnly
                                />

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
                        <Col
                            className="spaced-flex-start">
                            <button size="md"
                                className="submit-button"
                            onClick={()=>{
                                setDetails()
                            }}
                                type="button">
                                Add
                            </button>
                        </Col>

                    </Row>
                {(showNewDetails &&
                <>
                    <h2 className="header-style"> New Meter Service Details </h2>
                    <Row className="mb-3" >

                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Consumer Type" value={consumerTypeNew} >
                                <Select
                                    value={consumerTypeNew || undefined}
                                    onChange={(value) => setConsumerTypeNew(value)}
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

                    </Row>
                    {/* Show this Row only if consumerTypeNew is PRE, POST, SubMeter, or CheckMeter */}
                    {["PRE", "POST", "SubMeter", "CheckMeter"].includes(consumerTypeNew) && (
                        <Row>
                            <Col xs={3} style={{ marginBottom: "10px" }}>
                                <FloatingFormItem label="Meter Number" value={meterNumberNew} >
                                    <Select
                                        value={meterNumberNew}
                                        onChange={(value) => setMeterNumberNew(value)}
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
                        </Row>
                    )}
                    {/* ✅ Net Meter visible only for RE */}
                    {consumerTypeNew === "RE" && (
                        <Row>
                            <Col xs={3} style={{ marginBottom: "10px" }}>
                                <FloatingFormItem label="Net Meter" value={netMeter} >
                                    <Select
                                        value={netMeter}
                                        onChange={(value) => setNetMeter(value)}
                                        style={{ width: "100%" }}
                                    >
                                        <Select.Option value="">NA</Select.Option>
                                        {netMeterOptions.map((t) => (
                                            <Select.Option key={t.id} value={t.id}>
                                                {t.MeterNumber}
                                            </Select.Option>
                                        ))}
                                    </Select>
                                </FloatingFormItem>
                            </Col>
                        </Row>
                    )}

                    {/* ✅ Contracted Load text field visible only for PRE & POST */}
                    {["PRE", "POST"].includes(consumerTypeNew) && (
                        <Row>
                            <Col xs={3} style={{ marginBottom: "10px" }}>
                                <FloatingFormItem label="Contracted Load" value={contractedLoadNew} >
                                    <input
                                        type="text"
                                        value={contractedLoadNew}
                                        onChange={(e) => setContractedLoadNew(e.target.value)}
                                        style={{ width: "100%", padding: "6px", borderRadius: "4px", border: "1px solid #d9d9d9" }}
                                    />
                                </FloatingFormItem>
                            </Col>
                        </Row>
                    )}

                    {/* ✅ RES Capacity visible only for RE */}
                    {consumerTypeNew === "RE" && (
                        <Row>
                            <Col xs={3} style={{ marginBottom: "10px" }}>
                                <FloatingFormItem label="RES Capacity" value={resCapacity} >
                                    <input
                                        type="text"
                                        value={resCapacity}
                                        onChange={(e) => setResCapacity(e.target.value)}
                                        style={{
                                            width: "100%",
                                            padding: "6px",
                                            borderRadius: "4px",
                                            border: "1px solid #d9d9d9"
                                        }}
                                    />
                                </FloatingFormItem>
                            </Col>
                        </Row>
                    )}

                    {/* ✅ Parent Meter visible for SubMeter, CheckMeter, RE */}
                    {["SubMeter", "CheckMeter", "RE"].includes(consumerTypeNew) && (
                        <Row>
                            <Col xs={3} style={{ marginBottom: "10px" }}>
                                <FloatingFormItem label="Parent Meter" value={parentMeter} >
                                    <Select
                                        value={parentMeter}
                                        onChange={(value) => setParentMeter(value)}
                                        style={{ width: "100%" }}
                                    >
                                        <Select.Option value="">NA</Select.Option>
                                        {parentMeterOptions.map((t) => (
                                            <Select.Option key={t.ParentMeter} value={t.ParentMeter}>
                                                {t.ParentMeter}
                                            </Select.Option>
                                        ))}
                                    </Select>
                                </FloatingFormItem>
                            </Col>

                            <Col xs={3} style={{ marginBottom: "10px" }}>
                                <FloatingFormItem label="Contracted Load" value={contractedLoadNew} >
                                    <input
                                        type="text"
                                        value={contractedLoadNew}
                                        onChange={(e) => setContractedLoadNew(e.target.value)}
                                        style={{ width: "100%", padding: "6px", borderRadius: "4px", border: "1px solid #d9d9d9" }}
                                    />
                                </FloatingFormItem>
                            </Col>
                        </Row>
                    )}
                    <Row>
                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Load Unit" value={loadUnitNew} >
                                <Select
                                    value={loadUnitNew || undefined}
                                    onChange={(value) => setLoadUnitNew(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="HP">HP</Select.Option>
                                    <Select.Option value="kVA">kVA</Select.Option>
                                    <Select.Option value="kW">kW</Select.Option>

                                </Select>
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Category Name" value={categoryNameNew} >
                                <Select
                                    value={categoryNameNew}
                                    onChange={(value) => setCategoryNameNew(value)}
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
                            <FloatingFormItem label="Sub Category Name" value={subCategoryNameNew} required>
                                <Select
                                    value={subCategoryNameNew}
                                    onChange={(value) => setSubCategoryNameNew(value)}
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
                            <FloatingFormItem label="Installation Date" value={installationDateNew} required>
                                <DatePicker
                                    //showTime
                                    format="DD-MMM-YYYY "
                                    value={installationDateNew}
                                    onChange={(value) => setInstallationDateNew(value)}
                                    style={{ width: "100%" }}
                                />
                            </FloatingFormItem>
                        </Col>


                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Effective Date" value={effectiveDateNew} >
                                <DatePicker
                                    //showTime
                                    format="DD-MMM-YYYY "
                                    value={effectiveDateNew}
                                    onChange={(value) => setEffectiveDateNew(value)}
                                    style={{ width: "100%" }}
                                />
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Bill Group" value={billGroupNew}>
                                <Select
                                    value={billGroupNew}
                                    onChange={(value) => setBillGroupNew(value)}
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
                            <FloatingFormItem label="Bill Cycle" value={billCycleNew} >
                                <Select
                                    value={billCycleNew || undefined}
                                    onChange={(value) => setBillCycleNew(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="1">MONTHLY</Select.Option>
                                    <Select.Option value="2">BI-MONTHLY</Select.Option>
                                </Select>
                            </FloatingFormItem>
                        </Col>

                        <Col xs={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Bill Schedule" value={billScheduleNew} >
                                <Select
                                    value={billScheduleNew || undefined}
                                    onChange={(value) => setBillScheduleNew(value)}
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
                            <FloatingFormItem label="Consumer Status" value={consumerStatusNew} >
                                <Select
                                    value={consumerStatusNew || undefined}
                                    onChange={(value) => setConsumerStatusNew(value)}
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
                            <FloatingFormItem label="Commissionning Date" value={commissionningDateNew} required>
                                <DatePicker
                                    //showTime
                                    format="DD-MMM-YYYY "
                                    value={commissionningDateNew}
                                    onChange={(value) => setCommissionningDateNew(value)}
                                    style={{ width: "100%" }}
                                />
                            </FloatingFormItem>
                        </Col>


                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Supply Release Date" value={supplyReleaseDateNew} required>
                                <DatePicker
                                    //showTime
                                    format="DD-MMM-YYYY "
                                    value={supplyReleaseDateNew}
                                    onChange={(value) => setSupplyReleaseDateNew(value)}
                                    style={{ width: "100%" }}
                                />
                            </FloatingFormItem>
                        </Col>


                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Latitude" value={latitudeNew} >
                                <Input
                                    value={latitudeNew}
                                    onChange={(e) => setLatitudeNew(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>



                        <Col xs={3} style={{ marginBottom: "10px" }}>
                            <FloatingFormItem label="Longitude" value={longitudeNew}>
                                <Input
                                    value={longitudeNew}
                                    onChange={(e) => setLongitudeNew(e.target.value)}
                                />

                            </FloatingFormItem>
                        </Col>
                    </Row>
                                    </>
                                    )}



                    <h2 className="header-style"> Existing Service Details </h2>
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
                                    onChange={(e) => setContractedLoad(e.target.value)}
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
                    <h2 className="header-style"> Network Details </h2>
                    <Row>
                        <Col xs={4} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Network" value={network} >
                                <Input
                                    value={network}
                                    onChange={(e) => setNetwork(e.target.value)}
                                    readOnly
                                />

                            </FloatingFormItem>
                        </Col>

                        <Col xs={4} style={{ marginBottom: "10px", marginTop: "10px" }}>
                            <FloatingFormItem label="Office" value={office} >
                                <Input
                                    value={office}
                                    onChange={(e) => setOffice(e.target.value)}
                                    readOnly
                                />

                            </FloatingFormItem>
                        </Col>

                    </Row>

                    {/* Buttons */}
                    <Row className="m-1">
                        <Col className="spaced-flex-start">
                            <button size="md" className="submit-button" type="submit">
                                Update
                            </button>
                            <button size="md" className="cancel-button" onClick={onCancel}>
                                Cancel
                            </button>
                        </Col>
                    </Row>
                </Form>
            </Container>
        </Fragment>
    );

}
export default ConsumerUpdate;