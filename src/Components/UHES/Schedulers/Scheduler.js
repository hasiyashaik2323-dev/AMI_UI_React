import React, { useState } from "react";
import { Table, Button, Input, Select } from "antd";
import {
  EditOutlined,
  CalendarOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import SchedulerNew from "./SchedulerNew";

const { Option } = Select;

const Scheduler = () => {
  const [showNewComponent, setShowNewComponent] = useState(false);

  // Sample JSON data
  const dataSource = [
    {
      key: "1",
      jobName: "NFMS",
      jobState: "DISABLED",
      cronDescription: "Every 2 minutes",
      plugin: "ExportDataFromApiPlugin",
      nextRunTime: "05-04-2024 05:26 PM",
    },
    {
      key: "2",
      jobName: "Tinymesh_FOTA_Schedule_VTK_UPgrade",
      jobState: "DISABLED",
      cronDescription: "At 11:10 AM",
      plugin: "BulkCommandScheduler",
      nextRunTime: "30-05-2024 11:10 AM",
    },
    {
      key: "3",
      jobName: "Tinymesh_FOTA_Schedule_CPS_Downgrade",
      jobState: "DISABLED",
      cronDescription: "At 11:13 AM",
      plugin: "BulkCommandScheduler",
      nextRunTime: "30-05-2024 11:13 AM",
    },
  ];

  // Table columns
  const columns = [
    { title: "Job Name", dataIndex: "jobName", key: "jobName" },
    { title: "Job State", dataIndex: "jobState", key: "jobState" },
    { title: "Cron Description", dataIndex: "cronDescription", key: "cronDescription" },
    { title: "Plugin", dataIndex: "plugin", key: "plugin" },
    { title: "Next Run Time", dataIndex: "nextRunTime", key: "nextRunTime" },
    {
      title: "",
      key: "actions",
      render: () => (
        <div style={{ display: "flex", gap: "10px" }}>
          <EditOutlined style={{ color: "#1890ff", fontSize: "18px" }} />
          <CalendarOutlined style={{ color: "#1890ff", fontSize: "18px" }} />
          <CopyOutlined style={{ color: "#1890ff", fontSize: "18px" }} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      {!showNewComponent ? (
        <>
          {/* Top Filter Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: 16,
              gap: "10px",
            }}
          >
            <Select defaultValue="10" style={{ width: 80 }}>
              <Option value="10">10</Option>
              <Option value="20">20</Option>
              <Option value="50">50</Option>
            </Select>
            <Input placeholder="Job Name" style={{ width: 200 }} />
            <Input placeholder="Job State" style={{ width: 200 }} />
            <Input placeholder="Plugin Class" style={{ width: 200 }} />
            <Button type="primary">Search</Button>
          </div>

          {/* Antd Table */}
          <Table
            rowSelection={{}}
            dataSource={dataSource}
            columns={columns}
            pagination={false}
            bordered
          />

          {/* New Button below the table */}
          <div style={{ marginTop: 20 }}>
            <Button type="primary" onClick={() => setShowNewComponent(true)}>
              New
            </Button>
          </div>
        </>
      ) : (
        <SchedulerNew onCancel={() => setShowNewComponent(false)} />
      )}
    </div>
  );
};

export default Scheduler;
