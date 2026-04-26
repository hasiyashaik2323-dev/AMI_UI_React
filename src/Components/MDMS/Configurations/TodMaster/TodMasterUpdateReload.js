import { Fragment } from "react";
import { useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import TodMasterUpdate from "./TodMasterUpdate";


const TodMasterUpdateReload = ({ data, onCancel }) => {
  // State to force re-rendering of the TodMasterUpdate component
  const [key, setKey] = useState(0);

  // Handler function to reload (re-render) the child component by changing the key
  const reloadComponent = () => {
    console.log("Reloading TodMaster component...");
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
          <h5 style={{ margin: 0 }}>Update Tod Master</h5>
          <FontAwesomeIcon 
            icon={faRotateRight} 
            onClick={reloadComponent} 
            style={{ 
              color: "#F8F9FA", 
              cursor: 'pointer', 
              fontSize: '19px', 
              marginRight: '15px' 
            }} 
            title="Reload"
          />
        </div>
      </Row>

      {/* Child component which will re-render when `key` changes */}
      <TodMasterUpdate 
        key={key} 
        data={data} 
        onCancel={() => {
          console.log("Cancel action triggered from TodMasterUpdate");
          onCancel();
        }}  
      />
    </Fragment>
  );
};

export default TodMasterUpdateReload;
