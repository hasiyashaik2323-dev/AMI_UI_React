import { AgGridReact } from 'ag-grid-react';
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { TrashFill, Download, Search } from "react-bootstrap-icons";
import { Container, Row, Col, Button, Form } from "react-bootstrap";
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { Fragment,useState,useEffect } from 'react';

const ReLoadAlarmMaster =({onAlarmName,onNewTab})=>{  
  const [alarmData, setAlarmData] = useState();
  const [loadingStatus, setLoadingStatus] = useState('Data Loading');
  const [almCodeKey, setAlmCodeKey] = useState();
  const [almNameKey, setAlmNameKey] = useState();
  const [alarmColDefs, setAlarmColDefs] = useState([
    { headerName: "", field: "checkbox", checkboxSelection: true, flex: 1 },
    { headerName: "Alarm Code", field: "alaramCode", flex: 4, filter: true },
    {
      headerName: "Alarm Name", field: "alaramName", flex: 6, filter: true,
      cellStyle: {color:'blue'},
      onCellClicked: (params) =>{
        onAlarmName(params.data)
      }
    },
    {
      headerName: "",
      field: "actions",
      cellRenderer: (params) => {
        return (
          <span
            style={{ cursor: "pointer" }}
            title="Delete Row"
          >
            <TrashFill color="red" size="20" />
          </span>
        );
      },
      flex: 2
    }
  ]);
 
  //SERVICE CALL
  const tokenUrl = '/api/server3/UHES-0.0.1/oauth/token';
  const fetchAlarmGridData = async () => {
    try {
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
      const accessToken = tokenData.access_token;

      const dataResponse = await fetch('/api/server3/UHES-0.0.1/WS/getAllFepAlarams', {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      setAlarmData(responseData.data);
      if((responseData.data).length==0){
        setLoadingStatus('Data Not Found');
      }
      console.log('fetched service data:', (responseData.data));

    } catch (err) {
      console.error(err.message);
    }
  };
  useEffect(() => {
    fetchAlarmGridData();
  }, []);

  const exportCSV = () => {
    const csvData = alarmData.map(row => ({
      AlarmCode: row.alaramCode,
      AlarmName: row.alaramName,
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'AlarmMaster.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Alarms Master Data');
    const headers = Object.keys(alarmData[0] || {});
    const title = worksheet.addRow([`Alarm Master Data`]);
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

    alarmData.forEach(row => {
      worksheet.addRow(Object.values(row));
    });

    worksheet.autoFilter = {
      from: 'A2',
      to: `${String.fromCharCode(64 + headers.length)}2`
    };

    headers.forEach((header, index) => {
      const maxLength = Math.max(
        header.length,
        ...alarmData.map(row => row[header] ? row[header].toString().length : 0)
      );
      worksheet.getColumn(index + 1).width = maxLength + 2;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `AlarmMaster.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["Alarm Code", "Alarm Name"];
    const tableRows = [];

    alarmData.forEach(row => {
      tableRows.push([row.alaramCode, row.alaramName]);
    });

    doc.autoTable(tableColumn, tableRows);
    doc.save('AlarmMaster.pdf');
  };
  const exportXML = () => {
    if (!alarmData || alarmData.length === 0) {
      alert("No data available to export.");
      return;
    }
  
    let xmlContent = `<?xml version="1.0" encoding="UTF-8"?>\n<Alarms>\n`;
  
    alarmData.forEach(row => {
      xmlContent += `  <Alarm>\n`;
      xmlContent += `    <AlarmCode>${row.alaramCode}</AlarmCode>\n`;
      xmlContent += `    <AlarmName>${row.alaramName}</AlarmName>\n`;
      xmlContent += `  </Alarm>\n`;
    });
  
    xmlContent += `</Alarms>`;
  
    const blob = new Blob([xmlContent], { type: 'application/xml' });
    saveAs(blob, 'AlarmMaster.xml');
  };
  
  const searchData = () => {
    if (almCodeKey === "" && almNameKey === "") {
      setAlarmData(alarmData);
    } else {
      const filteredData = alarmData.filter((row) =>{
        if(almCodeKey !="" && almNameKey!=""){
          String(row.alaramCode).includes(almCodeKey) &&
          String(row.alaramName).includes(almNameKey)
        }
        else if(almCodeKey==""){
          String(row.alaramCode).includes(almCodeKey) ||
          String(row.alaramName).includes(almNameKey)
        }
      }
          // String(row.alaramCode).includes(almCodeKey) ||
          // String(row.alaramName).indexOf(almNameKey)!=-1
      );
      console.log('filtered data:',filteredData);
      setAlarmData(filteredData);
    }
  }
  return (
    <Fragment>
      {
        alarmData ? (
          <Container fluid className='p-1'>
            <Row className='m-1'>
              <Col xs={10} lg={6} className="d-flex justify-content-start gap-1">
                <Form.Group>
                  <Form.Control type="text" placeholder='alarmcode' value={almCodeKey} onChange={(e) => setAlmCodeKey(e.target.value)} />
                </Form.Group>
                <Form.Group>
                  <Form.Control type="text" placeholder="alarmname" value={almNameKey} onChange={(e) => setAlmNameKey(e.target.value)} />
                </Form.Group>
                <Search color="blue" size="15" onClick={searchData} className='my-auto ml-1' />
              </Col>
            </Row>
            <Row className='m-1'>
              <Col xs={12} className="mx-auto">
                <div
                  className="ag-theme-quartz"
                  style={{ height: 300, width: "100%" }}
                >
                  <AgGridReact
                    rowData={alarmData}
                    columnDefs={alarmColDefs}
                    pagination={true}
                    paginationPageSize={5}
                    paginationPageSizeSelector={[5, 10, 15, 20]}
                  />
                </div>
              </Col>
            </Row>
            <Row className='mt-1 mr-1'>
              <Col xs={12} className="d-flex justify-content-end">
                <span><Download color="black" size="10" /></span>
                <span className="text-primary" onClick={exportCSV}>CSV</span> |
                <span className="text-primary" onClick={exportExcel}>Excel</span> |
                <span className="text-primary" onClick={exportXML}>XML</span> |
                <span className="text-primary" onClick={exportPDF}>PDF</span>
              </Col>
            </Row>
            <Row className="m-1 mt-0">
              <Col xs={10} lg={4}>
                <Button size="sm" style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}} onClick={onNewTab}>NEW</Button>
              </Col>
            </Row>
          </Container>
        ) :
          (
            <Row className="m-1">
              <Col md={10} className="text-center text-danger mx-auto m-2 fs-5">
                {loadingStatus}
              </Col>
            </Row>
          )
      }
    </Fragment>
  );
}

export default ReLoadAlarmMaster;