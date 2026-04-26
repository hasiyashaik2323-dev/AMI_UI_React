  import React, { useState, useEffect } from "react";
  import { Table, Button, Popconfirm, Pagination } from "antd";
  import { TrashFill } from "react-bootstrap-icons";
  import * as ExcelJS from "exceljs";
  import { saveAs } from "file-saver";
  import jsPDF from "jspdf";
  import "jspdf-autotable";
  import { DownloadOutlined } from '@ant-design/icons';

  const AlarmMasterList = ({ onAlarmName, onNewTab }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    const tokenUrl = "/api/server4/MDMS-0.0.1/oauth/token";
    const dataUrl = "/api/server4/MDMS-0.0.1/WS/getAllAlarams";

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const fetchToken = async () => {
      const response = await fetch(tokenUrl, {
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
      const tokenData = await response.json();
      return tokenData.access_token;
    };

    const fetchData = async () => {
      setLoading(true);
      try {
        const token = await fetchToken();
        const res = await fetch(dataUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        setData(json.data || []);
      } catch (err) {
        console.error("Fetch error:", err);
        alert("Failed to fetch data.");
      } finally {
        setLoading(false);
      }
    };

    const deleteAlarm = async (id) => {
      try {
        const token = await fetchToken();
        const res = await fetch(`/api/server2/MDMS-0.0.1/WS/deleteAlarmMaster/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to delete");
        setData((prev) => prev.filter((item) => item.id !== id));
        alert("Deleted successfully");
      } catch (err) {
        console.error("Delete error:", err);
        alert("Failed to delete record.");
      }
    };

    useEffect(() => {
      fetchData();
    }, []);

    const columns = [
      {
        title: <span style={{ fontWeight: "bold" }}>Alarm Name</span>,
        dataIndex: "alarmName",
        key: "alarmName",
        render: (text, record) => (
          <span
            style={{ color: "blue", cursor: "pointer" }}
            onClick={() => onAlarmName(record.id)}
          >
            {text}
          </span>
        ),
        width:220
      },
      {
        title: <span style={{ fontWeight: "bold" }}>Alarm Code</span>,
        dataIndex: "alarmCode",
        key: "alarmCode",
        align: "center",
        width: 120
      },
      {
        title: <span style={{ fontWeight: "bold" }}>Alarm Description</span>,
        dataIndex: "alarmDescription",
        key: "alarmDescription",
        width:300
      },
      {
        title: <span style={{ fontWeight: "bold" }}>Delete</span>,
        key: "actions",
        align: "center",
        render: (_, record) => (
          <Popconfirm
            title="Are you sure you want to delete this item?"
            onConfirm={() => deleteAlarm(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <TrashFill color="red" size={18} style={{ cursor: "pointer" }} />
          </Popconfirm>
        ),
        width:100
      },
    ];

    const exportExcel = async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Alarm Master");
      worksheet.addRow(["Alarm Name", "Alarm Code", "Alarm Description"]).font = { bold: true };
      data.forEach((row) =>
        worksheet.addRow([row.alarmName, row.alarmCode, row.alarmDescription])
      );
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        "alarmMaster.xlsx"
      );
    };

    const exportCSV = () => {
      const csv = [
        "Alarm Name,Alarm Code,Alarm Description",
        ...data.map((row) => [row.alarmName, row.alarmCode, row.alarmDescription].join(",")),
      ].join("\n");
      saveAs(new Blob([csv], { type: "text/csv;charset=utf-8;" }), "alarmMaster.csv");
    };

    const exportPDF = () => {
      const doc = new jsPDF();
      doc.text("Alarm Master", 14, 10);
      doc.autoTable({
        head: [["Alarm Name", "Alarm Code", "Alarm Description"]],
        body: data.map((row) => [row.alarmName, row.alarmCode, row.alarmDescription]),
      });
      doc.save("AlarmMaster.pdf");
    };



     
    return (
      <div>
        {/* Top Row: Export + New */}
        <div className="d-flex justify-content-between align-items-center px-4 my-2 flex-wrap" style={{}}>
              <div className="d-flex align-items-center" style={{ marginLeft: "8px" }}>
              <Button
                size="sm"
                icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
                style={{
                  backgroundColor: "#3e5c76",
                  borderColor: "#3e5c76",
                  color: "white",
                  borderRadius: 0,
                  paddingLeft: 16,
                  paddingRight: 16,
                  height: "30px",
                  marginRight: "8px",
                }}
                onClick={exportExcel}
              >
                Excel
              </Button>
              <Button
                size="sm"
                icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
                style={{
                  backgroundColor: "#3e5c76",
                  borderColor: "#3e5c76",
                  color: "white",
                  borderRadius: 0,
                  paddingLeft: 16,
                  paddingRight: 16,
                  height: "30px",
                  marginRight: "8px",
                }}
                onClick={exportCSV}
              >
                CSV
              </Button>
              <Button
                size="sm"
                icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
                style={{
                  backgroundColor: "#3e5c76",
                  borderColor: "#3e5c76",
                  color: "white",
                  borderRadius: 0,
                  paddingLeft: 16,
                  paddingRight: 16,
                  height: "30px",
                }}
                onClick={exportPDF}
              >
                PDF
              </Button>
            </div>

            <div className="d-flex align-items-center">
                    <Button
                      size="sm"
                      style={{
                        backgroundColor: "#3e5c76",
                        borderColor: "#3e5c76",
                        color: "white",
                        borderRadius: 0,
                        paddingLeft: 16,
                        paddingRight: 16,
                        marginRight: "8px",
                        height: "30px", // same height as input
                      }}
                      onClick={onNewTab}
                    >
                      NEW
                    </Button>
                  </div>
          </div>

        {/* Table */}
        <div style={{ width: "100%" , marginLeft: 9, marginRight: 17, paddingRight: 35, paddingLeft: 19 }}>
        <div className="table-wrapper-with-footer">
        <Table
          dataSource={data.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
          columns={columns}
          bordered
          rowKey="id"
          size="small"
          className="custom-pagination-table"
          loading={loading}
          pagination={false}
        />

        {/* Footer Pagination */}
        <div className="custom-footer">
          <div className="footer-left" style={{width:"100%"}}>
            Showing Entities {pageSize * (currentPage - 1) + 1} to{' '} {Math.min(pageSize * currentPage, data.length)} of {data.length}
          </div>
            <div className="footer-right">

          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={data.length}
            showSizeChanger
            pageSizeOptions={["10", "20", "30", "50"]}
            onChange={(page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            }}
          />
          </div>
        </div>
        </div>
        </div>
      </div>
    );
  };

  export default AlarmMasterList;
