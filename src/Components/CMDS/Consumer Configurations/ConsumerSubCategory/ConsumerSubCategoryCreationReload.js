import { Fragment } from "react";
import { useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import CreateConsumerSubCategory from "./ConsumerSubCategoryCreation";
import "../../../CMDS/CMDS.css";
const CreateConsumerSubCategoryReload = ({ onCancel }) => {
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
         
          className="form-title-cmds"
        >
          <h5 style={{ margin: 0 }}>Create New Consumer Sub category</h5>
          <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
             className="reload-icon"
            title="Reload"
          />
        </div>
      </Row>


      {/* Child component that re-renders when key changes */}
      <CreateConsumerSubCategory 
        key={key} 
        onCancel={() => {
          console.log("Cancel action triggered from CreateConsumerSubCategoryReload");
          onCancel();
        }}  
      />
    </Fragment>
  );
};

export default CreateConsumerSubCategoryReload;
