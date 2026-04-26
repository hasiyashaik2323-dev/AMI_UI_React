import { Fragment, useState } from "react";
import { Row } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import ObjectsCreation from "./ObjectsCreation";

const ObjectsCreationReload = ({ onCancel }) => {
  const [key, setKey] = useState(0);

  const reloadComponent = () => {
    const newKey = key + 1;
    console.log(`🔄 Reload form (key ${newKey})`);
    setKey(newKey);
  };

  return (
    <Fragment>
      <Row>
        <div className="form-title-cmds">
          <h5 style={{ margin: 0 }}>Create New Object</h5>
          <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
            className="reload-icon"
            title="Reload Form"
          />
        </div>
      </Row>

      <ObjectsCreation
        key={key}
        onCancel={onCancel}
      />
    </Fragment>
  );
};

export default ObjectsCreationReload;
