import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { Row } from "react-bootstrap";
import { Fragment, useState, useEffect } from "react";
import NetworkAttributesMList from "./NetworkAttributesList";

/**
 * ✅ MeterStatusReload
 * A wrapper to reload the MeterStatusMList dynamically.
 * Supports both manual reload and prop-based reload.
 */
const NetworkAttributesMListReload = ({ onAttributeClick, onNewTab, reloadFlag }) => {
  const [key, setKey] = useState(0);

  /**
   * 🔄 Manual reload on icon click.
   */
  const reloadComponent = () => {
    setKey((prevKey) => {
      const newKey = prevKey + 1;
      console.log(`🔄 Manual reload: Component key changed from ${prevKey} to ${newKey}`);
      return newKey;
    });
  };

  /**
   * 🔁 Automatic reload when `reloadFlag` prop changes.
   */
  useEffect(() => {
    console.log("🛎 reloadFlag changed. Triggering auto-reload...");
    setKey((prevKey) => {
      const newKey = prevKey + 1;
      console.log(`🔁 Auto reload: Component key changed from ${prevKey} to ${newKey}`);
      return newKey;
    });
  }, [reloadFlag]);

  return (
    <Fragment>
      {/* 🔹 Title + Reload icon */}
      <Row>
        <div
         
          className="form-title-cmds"
        >
          <h5 style={{ margin: 0 }}>Network Attributes</h5>
          <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
            className="reload-icon"
            title="Reload"
          />
        </div>
      </Row>

      {/* 🔄 Dynamic reload of child list */}
      <NetworkAttributesMList
        key={key}
        onAttributeClick={(val) => {
          console.log("📦 onAttributeClick triggered with value:", val);
          onAttributeClick(val);
        }}
        onNewTab={(val) => {
          console.log("🆕 onNewTab callback triggered with value:", val);
          onNewTab(val);
        }}
      />
    </Fragment>
  );
};

export default NetworkAttributesMListReload;
