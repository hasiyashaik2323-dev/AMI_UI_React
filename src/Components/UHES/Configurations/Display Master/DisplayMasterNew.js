import React, { useState, useCallback, useEffect } from "react";
import { Col, Row } from "react-bootstrap";
import { TextField, Select, MenuItem, FormControl, InputLabel, Button } from '@mui/material';
import { AgGridReact } from 'ag-grid-react'; // Import ag-Grid
import 'ag-grid-community/styles/ag-grid.css'; // ag-Grid core styles
import 'ag-grid-community/styles/ag-theme-alpine.css'; // ag-Grid theme
import { saveAs } from 'file-saver'; // Import file-saver for file download

const DisplayMasterNew = ({ onBack }) => {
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
  const [selectedFile, setSelectedFile] = useState(null); // State for file upload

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

  // Function to handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      // You can add additional logic here to process the file
      console.log("Selected file:", file.name);
    }
  };

  // Function to handle sample file download
  const handleSampleFileDownload = () => {
    // Create a sample file content (e.g., a CSV or JSON file)
    const sampleFileContent = `Display Name,Hex Data`;

    // Create a Blob with the file content
    const blob = new Blob([sampleFileContent], { type: "text/csv;charset=utf-8;" });

    // Trigger the file download using file-saver
    saveAs(blob, "sample_file.csv");
  };

  return (
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <Row>
            <Col md={6}>
              <FormControl fullWidth>
                <InputLabel>Meter Types</InputLabel>
                <Select
                  className="custom-select"
                  value={selectedMeterType}
                  onChange={(e) => setSelectedMeterType(e.target.value)}
                  label="Meter Types"
                  style={{ width: "100%" }} // Increase width
                >
                  {meterTypes.map((type, index) => (
                    <MenuItem key={index} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Col>
            <Col md={6}>
              <FormControl fullWidth>
                <InputLabel>Meter Make</InputLabel>
                <Select
                  className="custom-select"
                  value={selectedMeterMake}
                  onChange={(e) => setSelectedMeterMake(e.target.value)}
                  label="Meter Make"
                  style={{ width: "100%" }} // Increase width
                >
                  {meterMakeData.map((make, index) => (
                    <MenuItem key={index} value={make}>
                      {make}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Col>
          </Row>
          {/* New Row for Sample File Button */}
          <Row style={{ marginTop: "20px" }}>
            <Col md={4}>
              <Button
                variant="contained"
                onClick={handleSampleFileDownload}
                style={{ width: "50%" }}
              >
                Sample File
              </Button>
            </Col>
          </Row>
          <Row style={{ marginTop: "20px" }}>
            <Col md={12}>
              <TextField
                fullWidth
                type="file"
                onChange={handleFileUpload}
                InputLabelProps={{ shrink: true }}
                label="Upload File"
                variant="outlined"
              />
            </Col>
          </Row>
          <div className="button-container" style={{ marginTop: "20px" }}>
            <Button variant="contained" className="custom-button" onClick={handleViewClick}>
              Upload
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default DisplayMasterNew;