import { Fragment, useState } from "react";
import { Row } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import MeterCategoryUpdate from "./MeterCategoryUpdation";
/**
 * ✅ MeterMakeUpdateReload
 * Wraps MeterMakeUpdate with a reload button to force re-render.
 */
const MeterCreateUpdateReload = ({ data, onCancel }) => {
  const [key, setKey] = useState(0);

  const reloadComponent = () => {
    console.log("🔄 Reloading MeterMakeUpdate component...");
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
          <h5 style={{ margin: 0 }}>Update Meter Categoryr</h5>
          <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
            className="reload-icon"
            title="Reload"
          />
        </div>
      </Row>

      <MeterCategoryUpdate
        key={key}
        data={data}
        onCancel={() => {
          console.log("❌ Cancel action triggered from MeterMakeUpdate");
          onCancel();
        }}
      />
    </Fragment>
  );
};

export default MeterCreateUpdateReload;
