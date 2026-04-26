import { Fragment, useState } from "react";
import { Row } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import ObjectTypesUpdate from "./ObjectTypesUpdate";
/**
 * ✅ ObjectsUpdateReload
 * Wraps ObjectsUpdate with a reload button to force re-render.
 */
const ObjectTypesUpdateReload = ({ data, onCancel }) => {
  const [key, setKey] = useState(0);

  const reloadComponent = () => {
    console.log("🔄 Reloading ObjectsUpdate component...");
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
          <h5 style={{ margin: 0 }}>Update ObjectsType</h5>
          <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
            className="reload-icon"
            title="Reload"
          />
        </div>
      </Row>

      <ObjectTypesUpdate
        key={key}
        data={data}
        onCancel={() => {
          console.log("❌ Cancel action triggered from ObjectsUpdate");
          onCancel();
        }}
      />
    </Fragment>
  );
};

export default ObjectTypesUpdateReload;
