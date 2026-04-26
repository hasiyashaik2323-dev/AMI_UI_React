import { useState } from "react";
import { Tabs } from "antd";
import CreateNetworkReload from "./NetworkCreationReload.js";
import NetworksListReload from "./NetworkListReload.js";
import UpdateNetworkReload from "./NetworkUpdationReload.js";

function NetworkTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleNetworkClick = (rowData) => {
    console.log("➡️ Meter Field Device Make:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Field Device Make requested");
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
              <CreateNetworkReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <UpdateNetworkReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <NetworksListReload
                onNetworkId ={handleNetworkClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default NetworkTabs;
