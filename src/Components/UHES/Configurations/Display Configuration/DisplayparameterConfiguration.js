import React, { useState, useCallback, useEffect } from "react";
import { Col, Row } from "react-bootstrap";
import { TextField, Select, MenuItem, FormControl, InputLabel, Button } from '@mui/material';
import { AgGridReact } from 'ag-grid-react'; // Import ag-Grid
import 'ag-grid-community/styles/ag-grid.css'; // ag-Grid core styles
import 'ag-grid-community/styles/ag-theme-alpine.css'; // ag-Grid theme
import './DisplayparameterUpdate.css';

const DisplayparameterConfiguration = ({ onBack }) => {
  const [loading, setLoading] = useState(true);
  const [dataAvailable, setDataAvailable] = useState(null);
  const [meterTypes, setMeterTypes] = useState([]);
  const [meterMakeData, setMeterMakeData] = useState([]);
  const [selectedMeterType, setSelectedMeterType] = useState("");
  const [selectedMeterMake, setSelectedMeterMake] = useState("");
  const [displayConfigName, setDisplayConfigName] = useState("");
  const [hexData, setHexData] = useState("");
  const [mode, setMode] = useState("");
  const [gridData, setGridData] = useState([]); // State for ag-Grid data
  const [nodata, setNodata] = useState(false);

  // ag-Grid column definitions
  const columnDefs = [
    { headerName: "Parameter Name", field: "parameterName" },
    { headerName: "Display Name", field: "displayName" },
    { headerName: "Hex Data", field: "hexData" },
  ];

  const fetchData = useCallback(async () => {
    try {
      const tokenUrl = "/api/server3/UHES-0.0.1/oauth/token";
      const tokenResponse = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "password",
          username: "Admin",
          password: "Admin@123",
          client_id: "fooClientId",
          client_secret: "secret",
        }),
      });

      if (!tokenResponse.ok) {
        setLoading(false);
        setDataAvailable("No Data Available");
        return;
      }

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      // Fetch Meter Types
      const dataUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterTypeDetails";
      const dataResponse = await fetch(dataUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const dataJson = await dataResponse.json();
      setMeterTypes(dataJson.data.map((item) => item.type));

      // Fetch Meter Make Details
      const meterMakeUrl = "/api/server3/UHES-0.0.1/WS/getmetermake";
      const meterMakeResponse = await fetch(meterMakeUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const meterMakeJson = await meterMakeResponse.json();
      setMeterMakeData(meterMakeJson.data.map((item) => item.make));

      setLoading(false);
    } catch (err) {
      console.error("Error fetching data:", err.message);
      setLoading(false);
      setDataAvailable("No Data Available");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Function to handle the "View" button click
  const handleViewClick = async () => {
    setNodata(true); // Set nodata to true when the "View" button is clicked
    if (!selectedMeterMake || !selectedMeterType) {
      alert("Please select Meter Make and Meter Type.");
      return;
    }

    try {
      const tokenUrl = "/api/server3/UHES-0.0.1/oauth/token";
      const tokenResponse = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "password",
          username: "Admin",
          password: "Admin@123",
          client_id: "fooClientId",
          client_secret: "secret",
        }),
      });

      if (!tokenResponse.ok) {
        throw new Error("Failed to fetch access token.");
      }

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      // Call the API with selected MeterMake and MeterType
      const apiUrl = `/api/server3/UHES-0.0.1/WS/getFepDisplayMasterByMakeAndType?MeterMake=${selectedMeterMake}&MeterType=${selectedMeterType}`;
      const response = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch data.");
      }

      const responseData = await response.json();

      if (responseData.data && responseData.data.length > 0) {
        setGridData(responseData.data); // Set data for ag-Grid
      } else {
        setGridData([]); // Clear grid data if no data is available
      }
    } catch (err) {
      console.error("Error fetching data:", err.message);
      setGridData([]); // Clear grid data on error
    }
  };

  return (
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <Row>
            <Col>
              <FormControl fullWidth>
                <InputLabel>Meter Types</InputLabel>
                <Select
                  className="custom-select"
                  value={selectedMeterType}
                  onChange={(e) => setSelectedMeterType(e.target.value)}
                  label="Meter Types"
                >
                  {meterTypes.map((type, index) => (
                    <MenuItem key={index} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Col>
            <Col>
              <FormControl fullWidth>
                <InputLabel>Meter Make</InputLabel>
                <Select
                  className="custom-select"
                  value={selectedMeterMake}
                  onChange={(e) => setSelectedMeterMake(e.target.value)}
                  label="Meter Make"
                >
                  {meterMakeData.map((make, index) => (
                    <MenuItem key={index} value={make}>
                      {make}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Col>
            <Col>
              <TextField
                className="custom-textfield"
                label="Display Config Name"
                value={displayConfigName}
                onChange={(e) => setDisplayConfigName(e.target.value)}
                sx={{
                  width: "280px", // Adjust width
                  "& .MuiInputBase-root": {
                    height: "40px", // Adjust height
                  },
                }}
              />
            </Col>
          </Row>
          <Row>
            <Col md={4}>
              <FormControl fullWidth>
                <InputLabel>Mode</InputLabel>
                <Select
                  className="custom-select"
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  label="Mode"
                >
                  <MenuItem value=""> </MenuItem>
                  <MenuItem value="mode 1">mode 1</MenuItem>
                  <MenuItem value="mode 2">mode 2</MenuItem>
                </Select>
              </FormControl>
            </Col>
          </Row>
          <div className="button-container">
            <Button variant="contained" className="custom-button" onClick={handleViewClick}>
              View
            </Button>
            <Button variant="contained" className="custom-button" onClick={onBack}>
              Back
            </Button>
          </div>

          {/* Conditionally render ag-Grid or "No Data Available" message */}
          {gridData.length > 0 ? (
            <div className="ag-theme-alpine" style={{ height: 400, width: "100%", marginTop: "20px" }}>
              <AgGridReact
                rowData={gridData}
                columnDefs={columnDefs}
                pagination={true}
                paginationPageSize={10}
              />
            </div>
          ) : (
            nodata && <p style={{ marginTop: "20px", textAlign: "center" }}>No Data Available</p>
          )}
        </>
      )}
    </div>
  );
};

export default DisplayparameterConfiguration;