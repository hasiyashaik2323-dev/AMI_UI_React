import { useState } from "react";
import { Tabs } from "antd";
import CreateFieldDeviceReload from "./FieldDeviceCreationReload.js";
import FieldDeviceListReload from "./FieldDeviceListReload.js";
import UpdateFieldDeviceReload from "./FieldDeviceUpdateReload.js";

function FieldDeviceTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleFielDeviceClick = (rowData) => {
    console.log("➡️  Field Device :", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Field Device  requested");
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
              <CreateFieldDeviceReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <UpdateFieldDeviceReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <FieldDeviceListReload
                onDeviceId={handleFielDeviceClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default FieldDeviceTabs;
