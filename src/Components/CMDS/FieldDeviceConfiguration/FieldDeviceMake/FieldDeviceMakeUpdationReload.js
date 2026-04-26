import { Fragment } from "react";
import { useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import FieldDeviceMakeUpdate from "./FieldDeviceMakeUpdate";

const FieldDeviceMakeUpdateReload = ({ data, onCancel }) => {
  // State to force re-rendering of the MeterMakeUpdate component
  const [key, setKey] = useState(0);

  // Handler function to reload (re-render) the child component by changing the key
  const reloadComponent = () => {
    console.log("Reloading Field Device type Update component...");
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
          <h5 style={{ margin: 0 }}>Update Field Device Make</h5>
          <FontAwesomeIcon 
            icon={faRotateRight} 
            onClick={reloadComponent} 
            className="reload-icon"
            title="Reload"
          />
        </div>
      </Row>

      {/* Child component which will re-render when `key` changes */}
      <FieldDeviceMakeUpdate 
        key={key} 
        data={data} 
        onCancel={() => {
          console.log("Cancel action triggered from FieldDeviceMakeUpdate");
          onCancel();
        }}  
      />
    </Fragment>
  );
};

export default FieldDeviceMakeUpdateReload;
