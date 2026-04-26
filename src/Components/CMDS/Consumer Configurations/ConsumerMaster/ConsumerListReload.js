import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { Row } from 'react-bootstrap';
import { Fragment, useState, useEffect } from "react";
import ConsumerMasterList from "./ConsumerList";
import "../../../CMDS/CMDS.css";


const ConsumerMasterListReload = ({ onConsumerId, onNewTab, reloadFlag }) => {
  // 🔹 State to manage dynamic re-rendering of FieldDeviceList using the key
  const [key, setKey] = useState(0);

  /**
   * 🔄 Manually triggers reload by changing the key
   */
  const reloadComponent = () => {
    setKey(prevKey => {
      const newKey = prevKey + 1;
      console.log(`🔄 Manual reload triggered. Component key changed from ${prevKey} to ${newKey}`);
      return newKey;
    });
  };

  /**
   * 🔁 Automatically triggers a reload whenever the reloadFlag prop changes
   */
  useEffect(() => {
    console.log("🛎 reloadFlag changed. Triggering auto-reload...");
    setKey(prevKey => {
      const newKey = prevKey + 1;
      console.log(`🔁 Auto reload. Component key changed from ${prevKey} to ${newKey}`);
      return newKey;
    });
  }, [reloadFlag]);

  return (
    <Fragment>
      <Row >
        <div className="form-title-cmds" >
          <h5 style={{margin:0}} > Consumer List</h5>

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


      {/* 🔄 Dynamic reload of the ConsumerMasterList component */}
      <ConsumerMasterList 
        key={key} 
        onConsumerId ={(val) => {
          console.log("📦 onConsumerId callback triggered with value:", val);
          onConsumerId(val);
        }} 
        onNewTab={(val) => {
          console.log("🆕 onNewTab callback triggered with value:", val);
          onNewTab(val);
        }} 
      />
    </Fragment>
  );
};

export default ConsumerMasterListReload;
