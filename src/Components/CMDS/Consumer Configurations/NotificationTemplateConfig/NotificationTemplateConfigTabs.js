import { useState } from "react";
import CreateNotificationTemplateReload from "./NotificationTemplateConfigCreationReload.js";
import NotificationTemplateListReload from "./NotificationTemplateConfigListReload.js";
import UpdateNotificationTemplateReload from "./NotificationTemplateConfigUpdationReload.js";

function NotificationTemplateTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleNotificationTemplateClick = (rowData) => {
    console.log("➡️ Notification Template clicked:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New NotificationTemplateConfigCreation requested");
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
              <CreateNotificationTemplateReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <UpdateNotificationTemplateReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <NotificationTemplateListReload
                onTemplateClick ={handleNotificationTemplateClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default NotificationTemplateTabs;
