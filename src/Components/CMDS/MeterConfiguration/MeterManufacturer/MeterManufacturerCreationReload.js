import { Fragment } from "react";
import { useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import CreateMeterManufacturer from "./MeterManufacturerCreation";

const CreateMeterManufacturerReload = ({ onCancel }) => {
  // State to manage dynamic key for forcing component re-render
  const [key, setKey] = useState(0);

  /**
   * Triggers re-render of the CreateMeterManufacturer component by updating its `key`
   */
  const reloadComponent = () => {
    setKey(prevKey => {
      const newKey = prevKey + 1;
      console.log(`Reload icon clicked. Component key updated from ${prevKey} to ${newKey}`);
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
          <h5 style={{ margin: 0 }}>Create New Meter Manufacturer</h5>
          <FontAwesomeIcon 
            icon={faRotateRight} 
            onClick={reloadComponent} 
           className="reload-icon"
            title="Reload Form"
          />
        </div>
      </Row>

      {/* Child component that re-renders when key changes */}
      <CreateMeterManufacturer 
        key={key} 
        onCancel={() => {
          console.log("Cancel action triggered from CreateMeterManufacturer");
          onCancel();
        }}  
      />
    </Fragment>
  );
};

export default CreateMeterManufacturerReload;
