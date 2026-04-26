import { Fragment } from "react";
import { useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import AlarmMasterUpdate from "./AlarmMasterUpdate";

const AlarmMasterReload = ({ data, onCancel }) => {
  // State to force re-rendering of the MeterMakeUpdate component
  const [key, setKey] = useState(0);

  // Handler function to reload (re-render) the child component by changing the key
  const reloadComponent = () => {
    console.log("Reloading Alarm MasterUpdate component...");
    setKey(prevKey => {
      const newKey = prevKey + 1;
      console.log(`Component key changed from ${prevKey} to ${newKey}`);
      return newKey;
    });
  };

  return (
    <Fragment>
      <Row>
        <div
          className="form-titles"
        >
          {/* Title and Reload Icon */}
          <h5 style={{ margin: 0 }}>Update Alarm Master</h5>
          <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
            style={{
              color: "#e7eaf0ff",
              cursor: 'pointer',
              fontSize: '19px',
              marginRight: '15px'
            }}
            title="Reload"
          />
        </div>
      </Row>

      {/* Child component which will re-render when `key` changes */}
      <AlarmMasterUpdate
        key={key}
        data={data}
        onCancel={() => {
          console.log("Cancel action triggered from MeterMakeUpdate");
          onCancel();
        }}
      />
    </Fragment>
  );
};

export default AlarmMasterReload;
