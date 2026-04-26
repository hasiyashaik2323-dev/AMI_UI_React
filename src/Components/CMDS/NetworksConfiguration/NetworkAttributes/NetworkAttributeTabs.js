import { useState } from "react";
import { Tabs } from "antd";
import NetworkAttributeCreateReload from "./NetworkAttributesCreationReload";
import NetworkAttributesMListReload from "./NetworkAttributeListReload.js";
import NetworkAttributeUpdateReload from "./NetworkAttributeUpdateReload";

function NetworkAttributeTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleNetworkAttributeClick = (rowData) => {
    console.log("➡️ Network Attribute clicked:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Network Attribute requested");
    setSelectedRowData(null);
    setNewTabMode(true);
  };

  const handleCancel = () => {
    console.log("❌ Cancel update/new");
    setSelectedRowData(null);
    setNewTabMode(false);
    setReloadFlag((prev) => !prev);
  };

  return  newTabMode ? (
              <NetworkAttributeCreateReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <NetworkAttributeUpdateReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <NetworkAttributesMListReload
                onAttributeClick={handleNetworkAttributeClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default NetworkAttributeTabs;
