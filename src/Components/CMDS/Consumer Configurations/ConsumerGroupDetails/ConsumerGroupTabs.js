import { useState } from "react";
import CreateConsumerGroupReload from "./ConsumerGroupCreationReload.js";
import ConsumerGroupListReload from "./ConsumerGroupDetsilsListReload.js";
import UpdateConsumerGroupReload from "./ConsumerGroupUpdationReload.js";

function ConsumerGroupTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleGroupClick = (rowData) => {
    console.log("➡️ Consumer Group clicked:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Consumer Group  requested");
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
              <CreateConsumerGroupReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <UpdateConsumerGroupReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <ConsumerGroupListReload
                onGroupClick={handleGroupClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default ConsumerGroupTabs;
