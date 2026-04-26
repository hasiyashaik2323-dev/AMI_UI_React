import React, { useEffect, useState } from "react";
import { Table, Spin, message, Row, Col, Input, Select, Button } from "antd";
import FloatingFormItem from "../Others/FloatingFormItem";

const { Option } = Select;

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";
const bulkonDemand = "/api/server5/MDMS-0.0.1/WS/bulkOnDemandReqDetails";
const commandListUrl = `/api/server5/MDMS-0.0.1/WS/getonDemandCommandlist`;

// 🔑 Token fetch function
const fetchToken = async () => {
  const tokenRes = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "password",
      username: "Admin",
      password: "Admin@123",
      client_id: "fooClientId",
      client_secret: "secret",
    }),
  });

  const tokenData = await tokenRes.json();
  if (tokenData.access_token) return tokenData.access_token;
  throw new Error("Failed to generate token");
};

const BulkOnDemand = () => {
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [jobName, setJobName] = useState(""); 
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [commands, setCommands] = useState([]); // 🔹 store command list

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = await fetchToken();

        // 🔹 Fetch Bulk On Demand Data
        const res = await fetch(bulkonDemand, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.status && data.data) {
          setTableData(data.data);
        } else {
          message.error("Failed to fetch bulk on demand data");
        }

        // 🔹 Fetch Command List for dropdown
        const commandRes = await fetch(commandListUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const commandData = await commandRes.json();
        if (commandData.status && commandData.data) {
          setCommands(commandData.data);
        } else {
          message.error("Failed to fetch command list");
        }
      } catch (err) {
        console.error(err);
        message.error("Error fetching data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = () => {
    console.log("Job Name:", jobName);
    console.log("Group:", selectedGroup);
    console.log("Type:", selectedType);
    // 🔹 You can call API here with jobName, selectedGroup, selectedType
  };

  const columns = [
    { title: "Group Name", dataIndex: "GroupName", key: "GroupName" },
    { title: "Type", dataIndex: "type", key: "type" },
    {
      title: "Total Process Devices",
      dataIndex: "totalProcessDevices",
      key: "totalProcessDevices",
      render: (text) => <span dangerouslySetInnerHTML={{ __html: text }} />,
    },
    { title: "Success Devices", dataIndex: "totalSucessDevices", key: "totalSucessDevices" },
    { title: "Failure Devices", dataIndex: "totalFailureDevices", key: "totalFailureDevices" },
    {
      title: "Pending Devices",
      dataIndex: "PendingDevices",
      key: "PendingDevices",
      render: (text) => <span dangerouslySetInnerHTML={{ __html: text }} />,
    },
    { title: "Job Create Time", dataIndex: "jobCreatetime", key: "jobCreatetime" },
    { title: "Job Update Time", dataIndex: "jobUpdatetime", key: "jobUpdatetime" },
    { title: "Response", dataIndex: "response", key: "response" },
    { title: "Reference Number", dataIndex: "refnumber", key: "refnumber" },
    { title: "Job Name", dataIndex: "jobName", key: "jobName" },
  ];

  return (
    <div style={{ padding: 20 }}>
      <Row gutter={16}>
        {/* 🔹 Job Name input */}
        <Col span={6}>
          <FloatingFormItem label="Job Name" value={jobName}>
            <Input
              value={jobName}
              onChange={(e) => setJobName(e.target.value)}
              placeholder=""
            />
          </FloatingFormItem>
        </Col>

        {/* 🔹 Group Name */}
        <Col span={6}>
          <FloatingFormItem label="Group Name" value={selectedGroup}>
            <Select
              style={{ width: "100%" }}
              value={selectedGroup}
              onChange={(value) => setSelectedGroup(value)}
              placeholder=""
            >
              <Option value="NRMC">N/A</Option>
              <Option value="RNMC">Test</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        {/* 🔹 Type dropdown populated from command list */}
        <Col span={6}>
        <FloatingFormItem label="Profile Name" value={selectedType}>
        <Select
            style={{ width: "100%" }}
            value={selectedType}
            onChange={(value) => setSelectedType(value)}
            placeholder=""
             virtual={false}
            // getPopupContainer={(trigger) => trigger.parentNode} // ✅ Keeps dropdown fixed
        >
            {commands.map((cmd) => (
            <Option key={cmd.CommandShortCode} value={cmd.CommandShortCode}>
                {cmd.CommandName}
            </Option>
            ))}
        </Select>
        </FloatingFormItem>
        </Col>

        {/* 🔹 Button */}
        <Col span={6}>
          <Button type="primary" onClick={handleSubmit} className="mdms-export-buttons">
            Send Request
          </Button>
        </Col>
      </Row>

      {/* Table */}
      {loading ? (
        <Spin tip="Loading..." style={{ display: "block", margin: "50px auto" }} />
      ) : (
        <Table
          columns={columns}
          dataSource={tableData}
          className="custom-table"
          rowKey={(record) => record.refnumber}
          scroll={{ x: true }}
          pagination={{ pageSize: 10 }}
        />
      )}
    </div>
  );
};

export default BulkOnDemand;