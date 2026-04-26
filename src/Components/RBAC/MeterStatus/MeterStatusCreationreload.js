import { Fragment, useState } from "react";
import { Row } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import MeterStatusCreation from "./MeterStatusCreation";

const MeterStatusCreationReload = ({ onCancel }) => {
  // State to force re-render of the MeterStatusCreation form
  const [key, setKey] = useState(0);

  /**
   * Trigger re-render by updating `key`
   */
  const reloadComponent = () => {
    const newKey = key + 1;
    console.log(`Reload icon clicked. Component key updated from ${key} to ${newKey}`);
    setKey(newKey);
  };

  return (
    <Fragment>
      <Row>
        <div
          
          className="form-title-cmds"
        >
          {/* Title and Reload Icon */}
          <h5 style={{ margin: 0 }}>Create New Meter Status</h5>
          <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
             className="reload-icon"
            title="Reload Form"
          />
        </div>
      </Row>

      {/* The form component that re-renders on key change */}
      <MeterStatusCreation
        key={key}
        onCancel={() => {
          console.log("Cancel action triggered from MeterStatusCreation");
          onCancel();
        }}
      />
    </Fragment>
  );
};

export default MeterStatusCreationReload;
