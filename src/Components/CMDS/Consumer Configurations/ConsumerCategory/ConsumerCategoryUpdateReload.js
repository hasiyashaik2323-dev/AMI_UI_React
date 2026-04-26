import { Fragment } from "react";
import { useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import ConsumerCategoryUpdate from "./ConsumerCategoryUpdate";  

const ConsumerCategoryUpdateReload = ({ data, onCancel }) => {
  // State to force re-rendering of the UpdateFieldDevice component
  const [key, setKey] = useState(0);

  // Handler function to reload (re-render) the child component by changing the key
  const reloadComponent = () => {
    console.log("Reloading  ConsumerCategoryUpdateReload component...");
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
          <h5 style={{ margin: 0 }}>Update Consumer Category </h5>
          <FontAwesomeIcon 
            icon={faRotateRight} 
            onClick={reloadComponent} 
           className="reload-icon"
            title="Reload"
          />
        </div>
      </Row>

      {/* Child component which will re-render when `key` changes */}
      <ConsumerCategoryUpdate 
        key={key} 
        data={data} 
        onCancel={() => {
          console.log("Cancel action triggered from ConsumerCategoryUpdate");
          onCancel();
        }}  
      />
    </Fragment>
  );
};

export default ConsumerCategoryUpdateReload;
