import { useState } from "react";
import { Tabs } from "antd";
import FieldDeviceTypeCreationReload from "./FieldDeviceTypeCreationReload.js";
import FieldDeviceTypeReload from "./FieldDeviceTypeReload.js";
import FieldDeviceTypeUpdateReload from "./FieldDeviceTypeUpdationReload.js";

function FieldDeviceTypeTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleFielDeviceTypeClick = (rowData) => {
    console.log("➡️ Meter Field Device type:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Field Device type requested");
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
              <FieldDeviceTypeCreationReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <FieldDeviceTypeUpdateReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <FieldDeviceTypeReload
                onFieldDeviceType={handleFielDeviceTypeClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default FieldDeviceTypeTabs;
