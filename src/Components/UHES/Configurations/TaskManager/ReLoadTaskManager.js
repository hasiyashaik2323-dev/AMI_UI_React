import { AgGridReact } from 'ag-grid-react';
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import {CheckCircle} from "react-bootstrap-icons";
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { Row, Col, Container, Form, Button, InputGroup,Modal } from "react-bootstrap";
import {Fragment,useState,useEffect} from 'react'

const ReLoadTaskManager = () => {
  const [groupName, setGroupName] = useState(null);
  const [gNameOpts, setGNameOpts] = useState([]);
  const [meterInterface, setMeterInterface] = useState();
  const [mIntOpts, setMIntOpts] = useState([]);
  const [inputType, setInputType] = useState('Reading');
  const [taskName, setTaskName] = useState();
  const [tNameOpts, setTNameOpts] = useState([]);
  const [dateType, setDateType] = useState();
  const [gridData, setGridData] = useState();
  const [searchKey, setSearchKey] = useState();
  const [loadingStatus, setLoadingStatus] = useState('Data Loading');
  const [configValue, setConfigValue] = useState();
  const [configType, setConfigType] = useState();
  const [cValue, setCValue] = useState();
  const [cType, setCType] = useState("Get");
  const [fromDate,setFromDate]=useState();
  const [toDate,setToDate]=useState();
  const [requestId,setRequestId]=useState();
  const [showModal,setShowModal]=useState(false);
  const [colDefs] = useState([
    { 
      field: "groupName", 
      filter: true, 
      headerName: "Group Name", 
      valueFormatter: (params) => params.value || '-' 
    },
    { 
      field: "transactionId", 
      filter: true, 
      headerName: "Transaction Id", 
      valueFormatter: (params) => params.value || '-' 
    },
    { 
      field: "dataType", 
      filter: true, 
      headerName: "Task Name", 
      valueFormatter: (params) => params.value || '-' 
    },
    { 
      field: "taskName", 
      filter: true, 
      headerName: "Date Type", 
      valueFormatter: (params) => params.value || '-' 
    },
    { 
      field: "requestTime", 
      filter: true, 
      headerName: "Request Time", 
      valueFormatter: (params) => params.value || '-' 
    },
    { 
      field: "succesCnt", 
      filter: true, 
      headerName: "Success Count", 
      valueFormatter: (params) => params.value || '-' 
    },
    { 
      field: "failureCnt", 
      filter: true, 
      headerName: "Failure Count", 
      valueFormatter: (params) => params.value || '-' 
    },
    { 
      field: "totalCnt", 
      filter: true, 
      headerName: "Total Count", 
      valueFormatter: (params) => params.value || '-' 
    },
    { 
      field: "endTime", 
      filter: true, 
      headerName: "End Time", 
      valueFormatter: (params) => params.value || '-' 
    },
    { 
      field: "meterInterface", 
      filter: true, 
      headerName: "Meter Interface", 
      valueFormatter: (params) => params.value || '-' 
    }
  ]);
  const configOptions = {
    LOAD_CURTAILMENT: [
      { value: "LOAD_CURTAILMENT_STATE", label: "Load Curtailment State" },
      { value: "LOAD_NORMAL", label: "Load Limit Normal (W)" },
      { value: "LOAD_MIN_UNDER_DURATION", label: "Min Under Threshold Duration (Min)" },
      { value: "LOAD_MIN_OVER_DURATION", label: "Min Over Threshold Duration (Min)" },
      { value: "PASSIVE_RELAY_TIME", label: "Passive Relay Time" },
    ],
    GENERAL_CONFIGURATION: [
      { value: "RTC", label: "RTC" },
      { value: "PROFILE_CAPTURE_PERIOD", label: "Profile Capture Period (Min)" },
      { value: "DEMAND_INTEGRATION_PERIOD ", label: "Demand Integration Period (Min)" },
      { value: "BILLING_PERIOD", label: "Billing Day Change" },
      { value: "PUSHIPCONFIG", label: "IP Address" },
      { value: "INSTANT_PUSH_CONFIGTIME", label: "Instant Push" },
      { value: "METERING_MODE", label: "Metering Mode" },
      { value: "MAX_DEMAND_RESET", label: "Max Demand Reset" },
      { value: "EVENT_PUSHIPCONFIG", label: "Event IP Address" },
      { value: "CT_RATIO", label: "CT Ratio" },
      { value: "PT_RATIO", label: "PT Ratio" },
      { value: "APPARENT_ENERGY", label: "Apparent energy computation type" }
    ],
    PRE_PAYMENT_CONFIGURATION: [
      { value: "PAYMENT_MODE", label: "Payment Mode" },
      { value: "LAST_TOCKEN_RECHARGE_AMOUNT", label: "Last token recharge amount" },
      { value: "LAST_TOCKEN_RECHARGE_TIME", label: "Last token recharge time" },
      { value: "BALANCE_TIME", label: "Current Balance Time" },
      { value: "TOTAL_AMOUNT_AT_LAST_RECHARGE", label: "Total Amount At Last Recharge" },
      { value: "BALANCE_AMOUNT", label: "Current Balance Amount" },
    ],
    ACTIVITYCALENDER: [
      { value: "DLMSACONF", label: "Activity Calendar" }
    ],
    PUSH_SCHEDULE_CONFIGURATIONS: [
      { value: "NODEPUSHCONFIGURATION", label: "Node Push Configuration" }
    ],
    ESW_CONFIGURATION: [
      { value: "ESW_CONFIG", label: "ESW Configuration" },
    ],
    LRC_CONFIGURATION: [
      { value: "LRC_CONFIG", label: "LRC Config" },
    ],
  };

  const filteredEditConfigs = configOptions[configType] || [];
  //SERVICE CALLS
  const tokenUrl = '/api/server3/UHES-0.0.1/oauth/token';
  const gNameUrl = '/api/server3/UHES-0.0.1/WS/getmetergroupbygroupname';
  const tNameUrl = '/api/server3/UHES-0.0.1/WS/findByCommandType';
  const gridUrl = '/api/server3/UHES-0.0.1/WS/getAllDataFepOndemandTaskManager';
  const fetchAccessToken = async () => {
    const tokenResponse = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'password',
        username: 'Admin',
        password: 'Admin@123',
        client_id: 'fooClientId',
        client_secret: 'secret',
      }),
    });

    if (!tokenResponse.ok) throw new Error('Failed to authenticate');
    const tokenData = await tokenResponse.json();
    return tokenData.access_token;
  }
  const fetchGroupNames = async () => {
    try {
      const accessToken = await fetchAccessToken();
      const dataResponse = await fetch(gNameUrl, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      setGNameOpts(responseData.data);
    } catch (err) {
      console.error(err.message);
    }
  }

  const fetchMeterInterfaces = async () => {
    try {
      const accessToken = await fetchAccessToken();
      const dataResponse = await fetch(`/api/server3/UHES-0.0.1/WS/getmeterinterface?groupName=${groupName}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      if((responseData.data).length==1){
        setMIntOpts(Array(responseData.data[0]));
      }
      else{
        setMIntOpts(responseData.data);
      }
      console.log('mints:',(responseData.data[0]));
    } catch (err) {
      console.error(err.message);
    }
  }
  const fetchTaskNames = async () => {
    try {
      const accessToken = await fetchAccessToken();
      const dataResponse = await fetch(tNameUrl, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      setTNameOpts(responseData.data);
    } catch (err) {
      console.error(err.message);
    }
  }
  const fetchGridData = async () => {
    try {
      const accessToken = await fetchAccessToken();
      const dataResponse = await fetch(gridUrl, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      setGridData(responseData.data);
    } catch (err) {
      console.error(err.message);
      setLoadingStatus('Data Not Found');
    }
  }
const sendOnDemandRequest = async () => {
  try {
    const accessToken=await fetchAccessToken();
    const dataResponse = await fetch(`/api/server3/UHES-0.0.1/WS/GroupOndemandRequest`,
      {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(
          {
            "datatype": dateType || "",
            "fromdate": fromDate || "",
            "groupName": groupName || "",
            "meterInterface": meterInterface || "",
            "method": "",
            "taskname": taskName || "",
            "todate": toDate || "",
            "userId": "Jahnavi",
            "value": cValue || ""
          }
        )
      });
      console.log('params passed',meterInterface);
    if (!dataResponse.ok) throw new Error('Failed to fetch data');
    const responseData = await dataResponse.json();
    setRequestId(responseData.data[0].transactionId);
    setShowModal(true);
  }
  catch(err){
    console.error(err.message);
  }
}
  useEffect(() => {
    fetchGroupNames();
    fetchTaskNames();
    fetchGridData();
  }, []);

  useEffect(() => {
    if(groupName!=null){
      fetchMeterInterfaces();
    }
  }, [groupName]);

  useEffect(() => {
    if(inputType=="Reading"){
    fetchTaskNames();  }
    fetchGridData();
  }, [inputType]);

const exportCSV = () => {
    const csvData = gridData.map(row => ({
      GROUPNAME: row.groupName,
      TRANSACTIONID: row.transactionId,
      DATATYPE: row.dataType,
      TASKNAME: row.taskName,
      REQUESTTIME:row.requestTime,
      SUCCESSCOUNT:row.succesCnt,
      FAILURECOUNT:row.failureCnt,
      TOTALCOUNT:row.totalCnt,
      ENDTIME:row.endTime,
      METERINTERFACE:row.meterInterface
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'RTCDRIFTREPORT.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('TASK MANAGER');
    const headers = Object.keys(gridData[0] || {});
    const title = worksheet.addRow([`TASKMANAGER`]);
    title.font = { bold: true, size: 16, color: { argb: 'FFFF00' } };
    title.alignment = { horizontal: 'center' };
    worksheet.mergeCells('A1', `${String.fromCharCode(64 + headers.length)}1`);

    const headerRow = worksheet.addRow(headers);

    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFADD8E6' },
      };
    });

    gridData.forEach(row => {
      worksheet.addRow(Object.values(row));
    });

    worksheet.autoFilter = {
      from: 'A2',
      to: `${String.fromCharCode(64 + headers.length)}2`
    };

    headers.forEach((header, index) => {
      const maxLength = Math.max(
        header.length,
        ...gridData.map(row => row[header] ? row[header].toString().length : 0)
      );
      worksheet.getColumn(index + 1).width = maxLength + 2;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `TASKMANAGER.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["GROUPNAME", "TRANSACTIONID", "DATATYPE", "TASKNAME","REQUESTTIME","SUCCESSCOUNT","FAILURECOUNT","TOTALCOUNT","ENDTIME","METERINTERFACE"];
    const tableRows = [];

    gridData.forEach(row => {
      tableRows.push([row.groupName, row.transactionId, row.dataType, row.taskName,row.requestTime,row.succesCnt,row.failureCnt,row.totalCnt,row.endTime,row.meterInterface]);
    });

    doc.autoTable(tableColumn, tableRows);
    doc.save('TASKMANAGER.pdf');
  };

  const copyData =()=>{
    const textData = gridData.map(row =>
      `${row.groupName}\t${row.transactionId}\t${row.dataType}\t${row.taskName}\t${row.requestTime}\t${row.succesCnt}\t${row.failureCnt}\t${row.totalCnt}\t${row.endTime}\t${row.meterInterface}`
    )
      .join("\n");
    navigator.clipboard.writeText(textData)
      .then(() => alert("Data copied to clipboard!"))
      .catch((error) => alert("Failed to copy data: " + error));
  }

  const searchData = (e) => {
    const searchValue = e.target.value;
    setSearchKey(searchValue);
    if (searchValue === "") {
      setGridData(gridData);
    } else {
      const filteredData = gridData.filter((row) =>
        Object.values(row).some((val) =>
          String(val).toLowerCase().includes(searchValue.toLowerCase())
        )
      );
      setGridData(filteredData);
    }
  };
  const ModalCmp = ({ requestId, onclose }) => {
    return (
      <Modal onHide={onclose} show={showModal} centered size="lg">
        <Modal.Header closeButton>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
          <CheckCircle color="green" size={15} />
          </div>
          <br />
          <h6 className="text-primary">Request Successfully With: {requestId}</h6>
        </Modal.Body>
        <Modal.Footer>
          <Button variant='secondary' onClick={onclose} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}>OK</Button>
        </Modal.Footer>
      </Modal>
    );
  }
  return (
    <Fragment>
      <Container fluid className='m-1'>
        <Form>
          <Row className="m-1">
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Group Name</Form.Label>
                <Form.Control as="select" value={groupName} onChange={(e) =>setGroupName(e.target.value)}>
                  <option value="" selected>-NA-</option>
                  {gNameOpts?.map((gnameopt, index) => (
                    <option key={index} value={gnameopt.GROUP_NAME}>{gnameopt.GROUP_NAME}</option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Meter Interface</Form.Label>
                <Form.Control as="select" value={meterInterface} onChange={(e) => setMeterInterface(e.target.value)}>
                  {mIntOpts?.map((mintopt, index) => (
                    <option key={index} value={mintopt.METER_INTERFACE}>{mintopt.METER_INTERFACE}</option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
            <Col xs={12} lg={4} className='d-flex justify-content-between'>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span></Form.Label>
                <Form.Check inline label="Reading" name="inputType" type="radio" id="radio1" value="Reading" checked={inputType === "Reading"} onChange={(e) => setInputType(e.target.value)} />
                <Form.Check inline label="Configurations" name="inputType" type="radio" id="radio2" value="Configurations" checked={inputType === "Configurations"} onChange={(e) => setInputType(e.target.value)} />
              </Form.Group>
            </Col>
          </Row>
          {(inputType === "Reading") && (
            <Row className="m-1">
              <Col xs={12} lg={6} >
                <Form.Group>
                  <Form.Label><span className="text-danger">*</span>Task Name</Form.Label>
                  <Form.Control as="select" value={taskName} onChange={(e) => setTaskName(e.target.value)}>
                    {tNameOpts?.map((tnameopt, index) => (
                      <option key={index} value={tnameopt.cmdShortName}>{tnameopt.fepCommandName}</option>
                    ))}
                  </Form.Control>
                </Form.Group>
              </Col>
              <Col xs={12} lg={6}>
                <Form.Group>
                  <Form.Label><span className="text-danger">*</span>Date Type</Form.Label>
                  <Form.Control as="select" value={dateType} onChange={(e) => setDateType(e.target.value)}>
                    <option value="">-NA-</option>
                    <option value="ALL">All</option>
                    <option value="SELECTIVE">Selective</option>
                  </Form.Control>
                </Form.Group>
              </Col>
            </Row>
          )}
          {
            (inputType === "Configurations") && (
              <Fragment>
                <Row className="mt-1">
                  <Col xs={12} lg={4} className="d-flex justify-content-start mx-auto">
                    <Form.Group>
                      <Form.Label><span className="text-danger">*</span></Form.Label>
                      <Form.Check inline label="Get" name="cType" type="radio" id="radio1" value="Get" checked={cType === "Get"} onChange={(e) => setCType(e.target.value)} />
                      <Form.Check inline label="Set" name="cType" type="radio" id="radio2" value="Set" checked={cType === "Set"} onChange={(e) => setCType(e.target.value)} />
                    </Form.Group>
                  </Col>
                </Row>
                <Row className="m-1">
                  <Col xs={12} lg={6}>
                    <Form.Group>
                      <Form.Label><span className="text-danger">*</span>Configurations</Form.Label>
                      <Form.Control as="select" value={configType} onChange={(e) => {
                        const selectedConfig = e.target.value;
                        setConfigType(selectedConfig);

                        const firstOption = configOptions[selectedConfig]?.[0]?.value || "";
                        setConfigValue(firstOption);
                      }}>
                        <option value="">-NA-</option>
                        <option value="LOAD_CURTAILMENT">Load Curtailment</option>
                        <option value="GENERAL_CONFIGURATION">General Configuration</option>
                        <option value="PRE_PAYMENT_CONFIGURATION">PrePayment Configuration</option>
                        <option value="ACTIVITYCALENDER">Activity Calender</option>
                        <option value="PUSH_SCHEDULE_CONFIGURATIONS">Push Schedule Configurations</option>
                        <option value="ESW_CONFIGURATION">ESW Configuration</option>
                        <option value="LRC_CONFIGURATION">LRC Configuration</option>
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col xs={12} lg={6}>
                    <Form.Group>
                      <Form.Label><span className="text-danger">*</span>Get/Set Configurations</Form.Label>
                      <Form.Control as="select" value={configValue} onChange={(e) => setConfigValue(e.target.value)}>
                        <option value="">-NA-</option>
                        {filteredEditConfigs.map((option, index) => (
                          <option key={index} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Form.Control>
                    </Form.Group>
                  </Col>
                </Row>
                {(cType==="Set") && (
                  <Row className="m-1">
                  <Col xs={12} lg={6}>
                    <Form.Group>
                      <Form.Label><span className="text-danger">*</span>Value</Form.Label>
                      <Form.Control type="text" value={cValue} onChange={(e) => setCValue(e.target.value)} />
                    </Form.Group>
                  </Col>
                </Row>
                )}
              </Fragment>
            )
          }
          <Row className="m-1">
            <Col xs={12} className="text-center">
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  sendOnDemandRequest();
                  // setLoadingStatus('Loading Data');
                  // fetchGridData();
                }} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}
              >Submit Request</Button>
            </Col>
          </Row>
        </Form>
        {gridData ? (
          <Container fluid className='m-2'>
            <Row className="mt-4">
              <Col xs={12} md={6} className="d-flex flex-wrap gap-1 mb-3">
                <Button size="md" onClick={exportExcel} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}>
                  Excel
                </Button>
                <Button  size="md" onClick={exportPDF} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}>
                  PDF
                </Button>
                <Button size="md" onClick={exportCSV} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}} >
                  CSV
                </Button>
                <Button size="md" onClick={copyData} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}>
                  Copy
                </Button>
              </Col>
              <Col xs={12} md={4} className="ms-auto">
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Search"
                    value={searchKey}
                    onChange={searchData}
                  />
                </InputGroup>
              </Col>
            </Row>
            <Row>
              <Col xs={12} className="mx-auto">
                <div
                  className="ag-theme-quartz"
                  style={{ height: 300, width: "100%" }}
                >
                  <AgGridReact
                    rowData={gridData}
                    columnDefs={colDefs}
                    pagination={true}
                    paginationPageSize={10}
                    paginationPageSizeSelector={[10, 15, 20]}
                  />
                </div>
              </Col>
            </Row>
          </Container>
        ) : (
          <Row>
            <Col md={10} className="text-center text-danger mx-auto m-2">
              {loadingStatus}
            </Col>
          </Row>
        )}
      </Container>
      {(showModal) && (
        <ModalCmp onclose={() => setShowModal(false)} requestId={requestId} />
      )}
    </Fragment>
  );
}

export default ReLoadTaskManager;