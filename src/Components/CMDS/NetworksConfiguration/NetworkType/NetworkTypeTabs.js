import { useState } from "react";
import { Tabs } from "antd";
import CreateNetworkTypeReload from "./NetworkTypeCreationReload.js";
import NetworkTypeMListReload from "./NetworkTypeListReload.js";
import UpdateNetworkTypeReload from "./NetworkTypeUpdateReload.js";

function NetworkTypeTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleNetworkTypeClick = (rowData) => {
    console.log("➡️ Network Type clicked:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Network Type requested");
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
              <CreateNetworkTypeReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <UpdateNetworkTypeReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <NetworkTypeMListReload
                onNetworkType={handleNetworkTypeClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default NetworkTypeTabs;
