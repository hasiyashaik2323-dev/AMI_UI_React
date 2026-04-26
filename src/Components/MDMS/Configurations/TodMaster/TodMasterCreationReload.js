import { Fragment } from "react";
import { useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import TodMasterCreation from "./TodMasterCreation";

const TodMasterCreationReload = ({ onCancel }) => {
  // State to manage dynamic key for forcing component re-render
  const [key, setKey] = useState(0);

  /**
   * Triggers re-render of the ReLoadNewMeter component by updating its `key`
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
          className="form-titles"
        >
          {/* Title and Reload Icon */}
          <h5 style={{ margin: 0 }}>Create New Tod Master</h5>
          <FontAwesomeIcon 
            icon={faRotateRight} 
            onClick={reloadComponent} 
            style={{ 
              color: "#F8F9FA", 
              cursor: 'pointer', 
              fontSize: '19px', 
              marginRight: '15px',
            }} 
            title="Reload Form"
          />
        </div>
      </Row>

      {/* Child component that re-renders when key changes */}
      <TodMasterCreation 
        key={key} 
        onCancel={() => {
          console.log("Cancel action triggered from TodMasterCreation");
          onCancel();
        }}  
      />
    </Fragment>
  );
};

export default TodMasterCreationReload;
