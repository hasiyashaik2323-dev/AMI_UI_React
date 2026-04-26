import { Fragment } from 'react';
import { useState, useEffect } from 'react';
import { Form, Col, Button, Container, Row,InputGroup } from 'react-bootstrap';
import { AgGridReact } from 'ag-grid-react';
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { saveAs } from 'file-saver';
import 'jspdf-autotable';
import jsPDF from 'jspdf';
import ExcelJS from 'exceljs';

const ReLoadDLMSCommandName = ({data,onCancel,onNewCommand}) => {
  const [dlmsCommandData,setDlmsCommandData]=useState();
  const [searchKey,setSearchKey]=useState();
  const [loadingStatus,setLoadingStatus]=useState(true);
  const [colDefs,setColDefs]=useState([
    { headerName: "", field: "checkbox", checkboxSelection: true, flex: 2, width: 100 },
    { field:"OBIS_NAME",headerName:"OBIS Name",filter:true,valueFormatter: (params) => (params.value === null ? "-" : params.value),},
    { field:"OBISCODE",headerName:"OBIS Code",filter:true,valueFormatter: (params) => (params.value === null ? "-" : params.value),},
    { field:"CLASS_TYPE",headerName:"Class Type",filter:true,valueFormatter: (params) => (params.value === null ? "-" : params.value),},
    { field:"CLASS_ID",headerName:"Interface Class",filter:true,valueFormatter: (params) => (params.value === null ? "-" : params.value),},
    { field:"AID",headerName:"AID",filter:true,valueFormatter: (params) => (params.value === null ? "-" : params.value),},
    { field:"DATA_TYPE",headerName:"Data Type",filter:true,valueFormatter: (params) => (params.value === null ? "-" : params.value),},
    { field:"GET_SET",headerName:"Get_Set",filter:true,valueFormatter: (params) => (params.value === null ? "-" : params.value),},
    { field:"SHORT_CODE",headerName:"Short Code",filter:true,valueFormatter: (params) => (params.value === null ? "-" : params.value),},
    { field:"Inner_DATATYPE",headerName:"InnerData Type",filter:true,valueFormatter: (params) => (params.value === null ? "-" : params.value),}
  ]);
  
  //SERVICE CALL
  const tokenUrl = "/api/server3/UHES-0.0.1/oauth/token";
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

  const fetchCommandGridData = async () => {
    try {
      const accessToken = await fetchAccessToken();
      const dataResponse = await fetch(`/api/server3/UHES-0.0.1/WS/getConfiguredOBISCodeList?MeterMakeId=${data.MTR_MAKE}&MeterTypeId=${data.MTR_TYPE}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      const cmdData = responseData.data;
      console.log('command grid data:', responseData.data);
      setDlmsCommandData(cmdData);
    } catch (err) {
      console.error(err.message);
    }
  }
  
  useEffect(() => {
    fetchCommandGridData();
  }, []);

  const exportCSV = () => {
    const csvData = dlmsCommandData.map(row => ({
      OBISNAME: row.OBIS_NAME,
      OBISCODE: row.OBISCODE,
      CLASSTYPE: row.CLASS_TYPE,
      INTERFACECLASS: row.CLASS_ID,
      AID:row.AID,
      DATATYPE:row.DATA_TYPE,
      GETSET:row.GET_SET,
      SHORTCODE:row.SHORT_CODE,
      INNERDATATYPE:row.Inner_DATATYPE
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'DLMSCOMMANDUPDATE.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('DLMS COMMAND UPDATE');
    const headers = Object.keys(dlmsCommandData[0] || {});
    const title = worksheet.addRow([`DLMS COMMAND UPDATE`]);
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

    dlmsCommandData.forEach(row => {
      worksheet.addRow(Object.values(row));
    });

    worksheet.autoFilter = {
      from: 'A2',
      to: `${String.fromCharCode(64 + headers.length)}2`
    };

    headers.forEach((header, index) => {
      const maxLength = Math.max(
        header.length,
        ...dlmsCommandData.map(row => row[header] ? row[header].toString().length : 0)
      );
      worksheet.getColumn(index + 1).width = maxLength + 2;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `DLMSCOMMANDUPDATE.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["OBISNAME", "OBISCODE", "CLASSTYPE", "INTERFACECLASS","AID","DATATYPE","GETSET","SHORTCODE","INNERDATATYPE"];
    const tableRows = [];

    dlmsCommandData.forEach(row => {
      tableRows.push([row.OBIS_NAME, row.OBISCODE, row.CLASS_TYPE, row.CLASS_ID,row.AID,row.DATA_TYPE,row.GET_SET,row.SHORT_CODE,row.Inner_DATATYPE]);
    });

    doc.autoTable(tableColumn, tableRows);
    doc.save('DLMSCOMMANDUPDATE.pdf');
  };

  const copyData =()=>{
    const textData = dlmsCommandData.map(row =>
      `${row.OBIS_NAME}\t${row.OBISCODE}\t${row.CLASS_TYPE}\t${row.CLASS_ID}\t${row.AID}\t${row.DATA_TYPE}\t${row.GET_SET}\t${row.SHORT_CODE}\t${row.Inner_DATATYPE}`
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
      setDlmsCommandData(dlmsCommandData);
    } else {
      const filteredData = dlmsCommandData.filter((row) =>
        Object.values(row).some((val) =>
          String(val).toLowerCase().includes(searchValue.toLowerCase())
        )
      );
      setDlmsCommandData(filteredData);
    }
  };
  return (
    <Fragment>
      <>
      {dlmsCommandData ? (
          <Container fluid className='p-1'>
            <Row className='m-1'>
              <Col xs={12} md={6} className="d-flex flex-wrap gap-1 mb-3">
                <Button variant="primary" size="md" onClick={exportExcel} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}>
                  Excel
                </Button>
                <Button variant="primary" size="md" onClick={exportPDF} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}>
                  PDF
                </Button>
                <Button variant="primary" size="md" onClick={exportCSV} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}>
                  CSV
                </Button>
                <Button variant="primary" size="md" onClick={copyData} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}>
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
            <Row className='m-1'>
              <Col xs={12} className="mx-auto">
                <div
                  className="ag-theme-quartz"
                  style={{ height: 350, width: "100%" }}
                >
                  <AgGridReact
                    rowData={dlmsCommandData}
                    columnDefs={colDefs}
                    pagination={true}
                    paginationPageSize={5}
                    paginationPageSizeSelector={[5, 10, 15, 20]}
                  />
                </div>
              </Col>
            </Row>
            <Row className='m-1'>
            <Col xs={10} lg={6} className='d-flex flex-wrap gap-1'>
              <Button size="md" style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}} onClick={onNewCommand}>New</Button>
              <Button size="md" style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}>Delete</Button>
              <Button size="md" onClick={onCancel} style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}}>Cancel</Button>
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
      </>
    </Fragment>
  );
}

export default ReLoadDLMSCommandName;