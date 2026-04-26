import { Fragment } from "react";
import { useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import MeterStatusGroupUpdate from "./MeterStatusGroupUpdation";


const MeterStatusGroupUpdateReload = ({ data, onCancel }) => {
  // State to force re-rendering of the MeterMakeUpdate component
  const [key, setKey] = useState(0);

  // Handler function to reload (re-render) the child component by changing the key
  const reloadComponent = () => {
    console.log("Reloading MeterManufacturer component...");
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
          style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            width: 'calc(100% - 40px)', 
            maxWidth: '100%', 
            padding: '10px',
            boxSizing: 'border-box',
            marginLeft: '12px'
          }} 
          className="form-title-cmds"
        >
          {/* Title and Reload Icon */}
          <h5 style={{ margin: 0 }}>Update Meter Status Group</h5>
          <FontAwesomeIcon 
            icon={faRotateRight} 
            onClick={reloadComponent} 
            style={{ 
              color: "#070b12", 
              cursor: 'pointer', 
              fontSize: '19px', 
              marginRight: '15px' 
            }} 
            title="Reload"
          />
        </div>
      </Row>

      {/* Child component which will re-render when `key` changes */}
      <MeterStatusGroupUpdate 
        key={key} 
        data={data} 
        onCancel={() => {
          console.log("Cancel action triggered from MeterStatusGroupUpdate");
          onCancel();
        }}  
      />
    </Fragment>
  );
};

export default MeterStatusGroupUpdateReload;
