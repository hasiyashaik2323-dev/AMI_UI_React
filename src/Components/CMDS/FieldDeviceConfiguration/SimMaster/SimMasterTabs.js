import { useState } from "react";
import { Tabs } from "antd";
import SimMasterCreationReload from "./SimMasterCreationReload.js";
import SimMasterReload from "./SimMasterReload.js";
import UpdateSimMasterReload from "./SimMasterUpdationReload.js";

function SimMasterTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleSimMasterClick = (rowData) => {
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
              <SimMasterCreationReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <UpdateSimMasterReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <SimMasterReload
                onSimId ={handleSimMasterClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default SimMasterTabs;
