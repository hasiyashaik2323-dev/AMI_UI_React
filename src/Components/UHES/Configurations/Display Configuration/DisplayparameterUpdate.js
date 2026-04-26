import React, { useState, useCallback, useEffect } from "react";
import { Col, Row } from "react-bootstrap";
import { TextField, Select, MenuItem, FormControl, InputLabel, Button } from '@mui/material';
import './DisplayparameterUpdate.css';

const DisplayparameterUpdate = ({ data, onBack  }) => {
  const [loading, setLoading] = useState(true);
  const [dataAvailable, setDataAvailable] = useState(null);
  const [meterTypes, setMeterTypes] = useState([]);
  const [meterMakeData, setMeterMakeData] = useState([]);
  const [selectedMeterType, setSelectedMeterType] = useState("");
  const [selectedMeterMake, setSelectedMeterMake] = useState("");
  const [displayConfigName, setDisplayConfigName] = useState("");
  const [hexData, setHexData] = useState("");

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
      const meterTypesList = dataJson.data.map((item) => item.type);
      setMeterTypes(meterTypesList);

      // Fetch Meter Make Details
      const meterMakeUrl = "/api/server3/UHES-0.0.1/WS/getmetermake";
      const meterMakeResponse = await fetch(meterMakeUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const meterMakeJson = await meterMakeResponse.json();
      const meterMakeList = meterMakeJson.data.map((item) => item.make);
      setMeterMakeData(meterMakeList);

      // Compare with Prop Data and Set Selected Values
      if (data && data.meterType && meterTypesList.includes(data.meterType)) {
        setSelectedMeterType(data.meterType);
      }

      if (data && data.meterManufacture && meterMakeList.includes(data.meterManufacture)) {
        setSelectedMeterMake(data.meterManufacture);
      }
      if (data.displayConfigName) {
        setDisplayConfigName(data.displayConfigName);
      }
      if (data.hexData) {
        setHexData(data.hexData);
      }

      setLoading(false);
    } catch (err) {
      console.error("Error fetching data:", err.message);
      setLoading(false);
      setDataAvailable("No Data Available");
    }
  }, [data]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
                   // Adjust width and height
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
                   // Adjust width and height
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
                label="Display Config Name"
                className="custom-textfield"
                value={displayConfigName}
                onChange={(e) => setDisplayConfigName(e.target.value)}
                sx={{
                    width: "280px", // Adjust width
                    "& .MuiInputBase-root": {
                      height: "40px", // Adjust height
                    },
                  }}
                 // Adjust width and height
              />
            </Col>
          </Row>
          <Row>
            <Col md={4}>
              <TextField
                label="Hex Data"
                className="custom-textfield"
                value={hexData}
                onChange={(e) => setHexData(e.target.value)}
                sx={{
                    width: "280px", // Adjust width
                    "& .MuiInputBase-root": {
                      height: "40px", // Adjust height
                    },
                  }}
                 // Adjust width and height
              />
            </Col>
          </Row>
          <div className="button-container">
            <Button variant="contained" className="custom-button">
              Update
            </Button>
            <Button variant="contained" className="custom-button" onClick={onBack}>
              Back
            </Button>
          </div>
        </>
      )}
      {dataAvailable && <p>{dataAvailable}</p>}
    </div>
  );
};

export default DisplayparameterUpdate;