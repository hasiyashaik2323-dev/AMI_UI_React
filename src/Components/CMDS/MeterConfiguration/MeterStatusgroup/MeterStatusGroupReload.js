import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { Row } from "react-bootstrap";
import { Fragment, useState, useEffect } from "react";
import MeterStatusGroupList from "./MeterStatusGroup";

/**
 * ✅ MeterStatusReload
 * A wrapper to reload the MeterStatusMList dynamically.
 * Supports both manual reload and prop-based reload.
 */
const MeterStatusGroupReload = ({ onMeterStatusGroup, onNewTab, reloadFlag }) => {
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
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "calc(100% - 40px)",
            maxWidth: "100%",
            padding: "10px",
            marginLeft: "12px",
            boxSizing: "border-box",
          }}
          className="form-title-cmds"
        >
          <h5 style={{ margin: 0 }}>Meter Status Group</h5>
          <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
            style={{
              color: "#070b12",
              cursor: "pointer",
              fontSize: "19px",
              marginRight: "15px",
            }}
            title="Reload"
          />
        </div>
      </Row>

      {/* 🔄 Dynamic reload of child list */}
      <MeterStatusGroupList
        key={key}
        onMeterStatusGroup={(val) => {
          console.log("📦 onMeterStatusGroup triggered with value:", val);
          onMeterStatusGroup(val);
        }}
        onNewTab={(val) => {
          console.log("🆕 onNewTab callback triggered with value:", val);
          onNewTab(val);
        }}
      />
    </Fragment>
  );
};

export default MeterStatusGroupReload;
