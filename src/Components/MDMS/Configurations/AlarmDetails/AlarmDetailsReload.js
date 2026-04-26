import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { Row } from "react-bootstrap";
import AlarmFilters from "./AlarmDetails";

const AlarmDetailsReload = ({ onAlarmName, reloadFlag }) => {
  const [componentKey, setComponentKey] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  const reloadComponent = () => {
    setComponentKey((prev) => prev + 1);
  };

  useEffect(() => {
    setComponentKey((prev) => prev + 1);
  }, [reloadFlag]);

  const toggleHelp = () => {
    setShowHelp((prev) => !prev);
  };

  return (
    <>
      <Row>
        <div
          className="form-titles"
        >
          <h5
            style={{
              margin: 0
            }}
          >
            Alarm Details
          </h5>

          <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
            style={{
              color: "rgb(255, 255, 255)",
              cursor: "pointer",
              fontSize: "19px",
              marginRight: "15px",
            }}
            title="Reload"
          />
        </div>

        {showHelp && (
          <>
            {/* Overlay */}
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                backgroundColor: "rgba(0, 0, 0, 0.4)",
                zIndex: 1000,
              }}
              onClick={() => setShowHelp(false)}
            />

            {/* Centered  Popup */}
            <div
              style={{
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                backgroundColor: "#fff",
                color: "#333",
                border: "1px solid #ccc",
                padding: "24px",
                borderRadius: "8px",
                width: "80%",
                maxWidth: "1000px",
                maxHeight: "85vh",
                overflowY: "auto",
                boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
                zIndex: 1001,
                fontFamily: "'Segoe UI', sans-serif",
                lineHeight: 1.6,
              }}
            > 
              <h5 style={{ fontWeight: "bold", marginBottom: "12px" }}>
                <u>Alarm Details</u>
              </h5>

              <p>
                The <strong>MDMS Alarm Details</strong>
                 screen provides a graphical and tabular summary of alarms
                 raised in the Meter Data Management System (MDMS), filtered by office location, date range,
                  and element type. It enables users to visualize and analyze alarm trends for quick and
                   effective operational responses. Displays the 
                   <strong>alarm types and their proportions</strong>
                    based on the selected filters.
              </p>

              <ul style={{ paddingLeft: "20px" }}>
                <li>Each slice represents a specific alarm type (e.g., Last Gasp, Tamper, Restore).</li>
                <li>
                  Shows <strong>alarm name, count, and percentage</strong> on hover.
                </li>
                <li>Clicking a slice filters the grid below for detailed analysis.</li>
              </ul>

              <h5 style={{ marginTop: "20px", fontWeight: "bold" }}>User Inputs:</h5>

              <ul style={{ paddingLeft: "20px" }}>
                <li>
                  <strong>Office ID Input</strong><br />
                  Users must enter or select an <strong>Office ID</strong> to filter alarm data specific to that office/location.
                </li>

                <li>
                  <strong>Date Range Selection (Radio Button)</strong><br />
                  Choose between:
                  <ul>
                    <li><strong>Today</strong> – View alarms generated on the current day.</li>
                    <li><strong>Last 7 Days</strong> – View cumulative alarms from the past 7 days.</li>
                  </ul>
                </li>

                <li>
                  <strong>Element Type Filter (Checkboxes)</strong><br />
                  Select one or more element types to filter alarms by:
                  <ul>
                    <li><strong>DTR</strong></li>
                    <li><strong>Feeder</strong></li>
                    <li><strong>Consumer</strong></li>
                  </ul>
                </li>
              </ul>

       
       <div
  style={{
    position: "fixed",
    top: "20px",
    right: "20px",
    fontSize: "18px",
    cursor: "pointer",
    color: "#333",
    zIndex: 1002,
    
  }}
  onClick={() => setShowHelp(false)} // or your close handler
  title="Close"
>
  &#x2715; {/* Unicode for cross (×) */}
</div>
            </div>

          </>
        )}

      </Row>

      <AlarmFilters key={componentKey} onAlarmName={onAlarmName} />
    </>
  );
};

export default AlarmDetailsReload;
