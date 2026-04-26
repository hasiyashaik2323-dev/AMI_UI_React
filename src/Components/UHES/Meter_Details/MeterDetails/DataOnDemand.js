import { AgGridReact } from 'ag-grid-react';
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { ClientSideRowModelModule } from 'ag-grid-community';
import Transactionidmodal from './Transactionidmodal';
import { useState, useEffect } from 'react';
import jsPDF from "jspdf";
import "jspdf-autotable";
import './styles.css';
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import loadingGif from '../../../../Assets/img2.gif';


const DataOnDemand = ({ meternum, meterman, meterty,permissions }) => {
  const [searchKey, setSearchKey] = useState("");
  const [profileOptions, setProfileOptions] = useState([]);
  const [profileName, setProfileName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [rowData, setRowData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [modal, setModal] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [loadingStatus, setLoadingStatus] = useState('Loading Data');
  const onMeterClick = (data) => {
    setTransactionId(data);
    setModal(true);
  };
  console.log(permissions);
  const [colDefs] = useState([
    { field: "transactionId", filter: true, flex: 2, headerName: "Transaction ID" ,  onCellClicked: (params) => {
      onMeterClick(params.data.transactionId);
    },
    cellClass: "blue-cell", 
    },
    { field: "requestType", filter: true, flex: 2, headerName: "Request Type" },
    { field: "requestTime", filter: true, flex: 2, headerName: "Request Time", valueFormatter: (params) =>{return  formatDateTime(params.value)||"-" } },
    { field: "requestFrom", filter: true, flex: 2, headerName: "Request From" },
    { field: "responseTime", filter: true, flex: 2, headerName: "Response Time", valueFormatter: (params) =>{return  formatDateTime(params.value)||"-" } },
    {
      field: "responseCode",
      filter: true,
      headerName: "Status",
      cellRenderer: (params) => {
        if (!params.value) return "--"; 
        const div = document.createElement("div");
        div.innerHTML = params.value;
        const text = div.textContent || div.innerText; 
        const boldTag = div.querySelector("b"); 
        const color = boldTag?.style.color || "black"; 
        return <span style={{ color, fontWeight: "bold" }}>{text}</span>;
      }}
  ]);
  //SERVICE URLS
  const tokenUrl = '/api/server3/UHES-0.0.1/oauth/token';
  const profileUrl = `/api/server3/UHES-0.0.1/WS/getProfileNamesForOndemand?cmdName=CONN%2CDISCONN`;
  console.log(permissions);
  const buildGridUrl = () => {
    const params = new URLSearchParams({
      meterNumber: meternum,
    });
    if (profileName) params.append("requestType", profileName);
    if (fromDate) params.append("createDateStart", fromDate);
    if (toDate) params.append("createDateEnd", toDate);

    return `/api/server3/UHES-0.0.1/WS/getdataByMeterNumberAndRequestType?${params.toString()}`;
  };

  const fetchProfileOptions = async () => {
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

      const dataResponse = await fetch(profileUrl, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      setProfileOptions(responseData.data);

    } catch (err) {
      console.error(err.message);
    }
    finally {
      setLoading(false);
    }
  };

  const fetchGridData = async () => {
    setFromDate('');
    setToDate('');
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

      const dataResponse = await fetch(buildGridUrl(), {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      setRowData(responseData.data);
      if((responseData.data).length==0){
        setLoadingStatus('Data not found');
      }
    } catch (err) {
      console.error(err.message);
    }
  };

  useEffect(() => {
    fetchProfileOptions();
    fetchGridData();
  }, []);

  const formatDateTime = (timestamp) => {
    if (!timestamp) return ''; // Handle null or undefined values
    const date = new Date(timestamp);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
};

  const exportCSV = () => {
    const csvData = rowData.map(row => ({
      TransactionID: row.transactionId,
      RequestType: row.requestType,
      RequestTime: row.requestTime,
      RequestFrom: row.requestFrom,
      ResponseTime: row.responseTime,
      ResponseCode: stripHtml(row.responseCode) 
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'DataOnDemand.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Data On Demand");
  
    const headers = Object.keys(rowData[0] || {});
  
    const title = worksheet.addRow(["Data On Demand"]);
    title.font = { bold: true, size: 16, color: { argb: "FFFF00" } };
    title.alignment = { horizontal: "center" };
    worksheet.mergeCells("A1", `${String.fromCharCode(64 + headers.length)}1`);
  
    // Add headers
    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFADD8E6" },
      };
    });
  
    // Add row data
    rowData.forEach((row) => {
      worksheet.addRow(
        headers.map((header) =>
          header === "responseCode" ? stripHtml(row[header]) : row[header]
        )
      );
    });
  
    // Apply auto-filter
    worksheet.autoFilter = {
      from: "A2",
      to: `${String.fromCharCode(64 + headers.length)}2`,
    };
  
    // Adjust column widths
    headers.forEach((header, index) => {
      const maxLength = Math.max(
        header.length,
        ...rowData.map((row) => stripHtml(row[header])?.length || 0)
      );
      worksheet.getColumn(index + 1).width = maxLength + 2;
    });
  
    // Generate Excel file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "DataOnDemand.xlsx");
  };
  
  
 
  
  const stripHtml = (html) => {
    if (!html) return ""; 
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["Transaction Id", "Request Type", "Request Time", "Request From", "Response Time", "Response Code"];
    const tableRows = [];

    rowData.forEach(row => {
      tableRows.push([row.transactionId, row.requestType, row.requestTime, row.requestFrom, row.responseTime, stripHtml(row.responseCode) ]);
    });

    doc.autoTable(tableColumn, tableRows);
    doc.save('DataOnDemand.pdf');
  };

  const searchData = (e) => {
    const searchValue = e.target.value;
    setSearchKey(searchValue);
    if (searchValue === "") {
      setRowData(rowData);
    } else {
      const filteredData = rowData.filter((row) =>
        Object.values(row).some((val) =>
          String(val).toLowerCase().includes(searchValue.toLowerCase())
        )
      );
      setRowData(filteredData);
    }
  };
  return (
    <div className="container-fluid col-xs-12">
      <form className='form mt-4 mx-auto'>
        <div className="col-xs-10 col-md-4">
          <label htmlFor="profileName">
            Profile Name <span className="text-danger">*</span>
          </label>
          <div className="input-group">
            <div className="border border-left-danger border-left-5" ></div>
            <select
              id="profileName"
              className="form-control"
              aria-label="Profile Name" required
              onChange={(e) => setProfileName(e.target.value)}
            >
              <option value="" disabled selected>
                -NA-
              </option>
              {profileOptions.map((profOption, index) => (
                <option key={index} value={profOption.CMD_SHORT_NAME}>
                  {profOption.FEP_COMMAND_NAME}
                </option>
              ))}
            </select>
          </div>
        </div><br />
        {(profileName === "LP" || profileName === "COE" || profileName === "CE" || profileName === "ED" || profileName === "EOB" || profileName === "NRE" || profileName === "OE" || profileName === "PF" || profileName === "TE" || profileName === "VE")
          && (
            <div className='d-flex flex-row justify-content-between col-xs-10 mx-auto'>
              <div className='col-xs-10 col-md-4'>
                <label htmlFor='fromDate'>
                  From Date
                </label>
                <div className='input-group'>
                  <div className="border border-left border-left-5 border-danger" ></div>
                  <input
                    type="datetime-local"
                    id="fromDate"
                    value={fromDate}
                    onChange={(e) => setFromDate((e.target.value).replace('T',' '))}
                    className='form-control border border-left-3 border-danger'
                    placeholder='From Date'
                  />
                </div>
              </div>
              <div className='col-xs-10 col-md-4'>
                <label htmlFor='toDate'>
                  To Date
                </label>
                <div className='input-group'>
                  <div className="border-left border-left-5 border-danger" ></div>
                  <input
                    type="datetime-local"
                    id="toDate"
                    value={toDate}
                    onChange={(e) => setToDate((e.target.value).replace('T',' '))}
                    className='form-control border border-left-3 border-danger'
                    placeholder='To Date'
                  />
                </div>
              </div>
            </div>
          )}
          {permissions && (
        <div className='col-8  m-2 text-center mx-auto mt-3'>
          <button className='btn btn-primary btn-md'
            style={{backgroundColor:'#5cb0e7'}}
            onClick={(e) => {
              e.preventDefault();
              setLoadingStatus('Loading Data');
              fetchGridData();
            }}
          >
            Send Request
          </button>
        </div>
          )}
      </form>
      {rowData ?(
        <div className='container-fluid col-12'>
          <div className="d-flex flex-wrap mt-4">
            <div className="d-flex flex-wrap" style={{ marginLeft: '1vw', gap: '1vw' }}>
              <button className="btn btn-primary btn-md mr-1" onClick={exportExcel} style={{backgroundColor:'#5cb0e7'}}>Excel</button>
              <button className="btn btn-primary btn-md mr-1" onClick={exportPDF} style={{backgroundColor:'#5cb0e7'}}>PDF</button>
              <button className="btn btn-primary btn-md mr-1" onClick={exportCSV} style={{backgroundColor:'#5cb0e7'}}>CSV</button>
            </div>
            <div className="align-right" style={{ marginLeft: '2vw' }}>
              <input type="text" className="form-control" placeholder="search" value={searchKey} onChange={searchData} />
            </div>
          </div>
          {loading ? (
        <img src={loadingGif} alt="Loading..." style={{ width: '150px', height: '150px', margin:'50px 350px' }} />
      ) : (
          <div className="container-fluid ag-theme-quartz mt-3 mx-auto" style={{ height: 350, width: "100%" }}>
            <AgGridReact
              rowData={rowData}
              columnDefs={colDefs}
              pagination={true}
              paginationPageSize={5}
              paginationPageSizeSelector={[5, 10, 15, 20]}
              modules={[ClientSideRowModelModule]}
            />
          </div>
          )}
        </div>
      ):(
        <div className='text-danger mx-auto text-center'>
            {loadingStatus}
          </div>
      )
    }

{modal && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 1050,
            backgroundColor: "#fff",
            width: "1100px",
            borderRadius: "5px",
            boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.3)",
            padding: "1em",
            marginLeft: "50px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <button
              onClick={() => setModal(false)}
              style={{ background: "none", border: "none", fontSize: "1.5rem" }}
            >
              &times;
            </button>
          </div>
          <div style={{ maxHeight: "400px", width: "1060px", overflowY: "auto" }}>
            <Transactionidmodal transactionId={transactionId} meternum={meternum} meterman={meterman} meterty={meterty}/>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1em" }}>
            <button onClick={() => setModal(false)} style={{ padding: "0.5em 1em", cursor: "pointer" }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataOnDemand;
