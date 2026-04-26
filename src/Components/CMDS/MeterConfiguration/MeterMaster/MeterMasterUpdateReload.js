import { Fragment } from "react";
import { useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import MeterMasterUpdate from "./MeterMasterUpdate";


const MeterMasterUpdateReload = ({ data, onCancel }) => {
  // State to force re-rendering of the MeterMakeUpdate component
  const [key, setKey] = useState(0);

  // Handler function to reload (re-render) the child component by changing the key
  const reloadComponent = () => {
    console.log("Reloading Meter master component...");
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
        
          className="form-title-cmds"
        >
          {/* Title and Reload Icon */}
          <h5 style={{ margin: 0 }}>Update Meter Master</h5>
          <FontAwesomeIcon 
            icon={faRotateRight} 
            onClick={reloadComponent} 
          className="reload-icon "
            title="Reload"
          />
        </div>
      </Row>

      {/* Child component which will re-render when `key` changes */}
      <MeterMasterUpdate 
        key={key} 
        data={data} 
        onCancel={() => {
          console.log("Cancel action triggered from MeterMasterUpdate");
          onCancel();
        }}  
      />
    </Fragment>
  );
};

export default MeterMasterUpdateReload;
