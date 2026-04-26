import { Fragment } from "react";
import { useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import CreateFieldDevice from "./FieldDeviceCreation";
import "../../../CMDS/CMDS.css";

const CreateFieldDeviceReload = ({ onCancel }) => {
  // State to manage dynamic key for forcing component re-render
  const [key, setKey] = useState(0);

  /**
   * Triggers re-render of the CreateFieldDevice component by updating its `key`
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
      <Row >
        <div className="form-title-cmds" >
          <h5 style={{margin:0}} > Create New FieldDevice</h5>

            <div >
            <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
            className="reload-icon"
            title="Reload"
          />
          </div>
        </div>
        
      </Row>

      {/* Child component that re-renders when key changes */}
      <CreateFieldDevice 
        key={key} 
        onCancel={() => {
          console.log("Cancel action triggered from CreateFieldDevice");
          onCancel();
        }}  
      />
    </Fragment>
  );
};

export default CreateFieldDeviceReload;
