import React, { useEffect, useState } from 'react';
import { Col, Row, Table, Spin } from 'antd';
import ReactECharts from 'echarts-for-react';
import * as ExcelJS from "exceljs";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { saveAs } from "file-saver";
import { DownloadOutlined } from '@ant-design/icons';
import { Button } from "antd"; // ✅ Added Button here



const AlarmDetailsGraph = () => {
    const [data, setData] = useState([]);
    const [Tabledata, setTableData] = useState([]);
    const [loading, setLoading] = useState(true);
     const [token, setToken] = useState('');
    const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

    const fetchGraphData = async () => {
        try {
            const tokenResponse = await fetch(tokenUrl, {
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

            const tokenData = await tokenResponse.json();
            const token = tokenData.access_token;
            setToken(token);

            const res = await fetch("/api/server5/MDMS-0.0.1/WS/getAlarmGraph?date=Seven&elementType=C&officeId=d69a704b-2cbe-4e1a-af71-c9362a73e18b", {
                headers: { Authorization: `Bearer ${token}` },
            });

            const json = await res.json();
            const { xData, ydata1 } = json;

            const formattedData = xData.map((label, index) => ({
                name: label,
                value: ydata1[index],
            }));

            setData(formattedData);
        } catch (err) {
            console.error("Failed to fetch chart data:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchGraphDataTable = async () => {
        try {
            const tokenResponse = await fetch(tokenUrl, {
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

            const tokenData = await tokenResponse.json();
            const token = tokenData.access_token;

            const res = await fetch("/api/server5/MDMS-0.0.1/WS/getAlarmGrid?date=Seven&elementType=C&officeId=d69a704b-2cbe-4e1a-af71-c9362a73e18b", {
                headers: { Authorization: `Bearer ${token}` },
            });

            const json = await res.json();

            const formatted = json.data.map((item, index) => ({
                key: index,
                alarmName: item["Alaram Name"],
                count: item["Count"]
            }));

            setTableData(formatted);
        } catch (err) {
            console.error("Failed to fetch table data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGraphData();
        fetchGraphDataTable();
    }, []);

    const chartOptions = {
        tooltip: { trigger: 'item' },
        legend: { orient: 'vertical', left: 'left' },
        series: [{
            name: 'Access From',
            type: 'pie',
            radius: '60%',
            data: data,
            emphasis: {
                itemStyle: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
            }
        }]
    };

    const exportExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Alarm Graph Data");

        worksheet.columns = [
            { header: "Alarm Name", key: "alarmName", width: 30 },
            { header: "Count", key: "count", width: 10 },
        ];

        worksheet.addRows(Tabledata);

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        saveAs(blob, "AlarmGraphData.xlsx");
    };

    const exportCSV = () => {
        const header = "Alarm Name,Count\n";
        const rows = Tabledata.map(item => `${item.alarmName},${item.count}`).join("\n");

        const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "AlarmGraphData.csv");
    };

   const exportPDF = () => {
  const doc = new jsPDF();

  const title = "Alarm Graph Data";
  const pageWidth = doc.internal.pageSize.getWidth(); // Get total width of the PDF page
  const textWidth = doc.getTextWidth(title); // Get width of the title text
  const textX = (pageWidth - textWidth) / 2; // Center X position

  doc.text(title, textX, 10); // Draw centered title at Y = 15

  const tableRows = Tabledata.map(item => [item.alarmName, item.count]);

  doc.autoTable({
    head: [["Alarm Name", "Count"]],
    body: tableRows,
    startY: 20,
    styles: {
      fontSize: 10,
      cellPadding: 4,
      lineColor: [220, 220, 220],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [62, 92, 118],
      textColor: 255,
      fontStyle: "bold",
      lineColor: [220, 220, 220],
      lineWidth: 0.2,
    },
    theme: "grid",
  });

  doc.save("AlarmGraphData.pdf");
};



    const tableColumns = [
        {
            title: <span style={{ fontWeight: 'bold' }}>Alarm Name</span>,
            dataIndex: 'alarmName',
            key: 'alarmName',
        },
        {
            title: <span style={{ fontWeight: 'bold' }}>Count</span>,
            dataIndex: 'count',
            key: 'count',
            align: 'center',
        },
    ];


// Define buttonStyle here to avoid "not defined" error
  const buttonStyle = {
    backgroundColor: "#3e5c76",
    borderColor: "#3e5c76",
    color: "white",
    borderRadius: 0,
    paddingLeft: 16,
    paddingRight: 16,
    height: "30px",
    marginRight: "8px",
  };
    return (
        <div style={{ padding: '20px' }}>
            <div
                style={{
                    
                    borderRadius: "8px",
                    padding: "20px",
                    boxShadow: "0 2px 8px rgba(10, 153, 34, 0.1)",
                }}
            >
                <Row gutter={16}>
                    <Col xs={24} md={12}>
                        {loading ? (
                            <Spin />
                        ) : (
                            <div
                                style={{
                                    backgroundColor: "#868b8f10",   //chat background 
                                    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                                    padding: "20px",
                                    borderRadius: "4px",
                                }}
                            >
                                <ReactECharts option={chartOptions} style={{ height: '400px' }} />
                            </div>
                        )}
                    </Col>

                    <Col xs={24} md={12}>
                        <div style={{ padding: '0 20px' }}>
                            <div
                                style={{ fontSize: "14px", marginBottom: "10px" }}
                                className="d-flex justify-content-start"
                            >
                                 <div className="d-flex align-items-center" style={{ fontSize: "14px", marginBottom: "16px" }}>
                                          <Button
                                            size="sm"
                                      icon={<DownloadOutlined />}
                                            style={buttonStyle}
                                            onClick={exportExcel}
                                          >
                                            Excel
                                          </Button>
                                          <Button
                                           size="sm"
                                      icon={<DownloadOutlined />}
                                            style={buttonStyle}
                                            onClick={exportCSV}
                                          >
                                            CSV
                                          </Button>
                                          <Button
                                           size="sm"
                                      icon={<DownloadOutlined />}
                                            style={buttonStyle}
                                            onClick={exportPDF}
                                          >
                                            PDF
                                          </Button>
                                        </div>

                            </div>

                            {loading ? (
                                <Spin />
                            ) : (
                                <Table
                                    dataSource={Tabledata}
                                    columns={tableColumns}
                                    className="custom-table"
                                    pagination={false}
                                    bordered
                                    size="small"
                                    style={{
                                    backgroundColor: "#868b8f10",  //Table background
                                    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                                    padding: "20px",
                                    borderRadius: "4px",
                                }}
                                />
                            )}
                        </div>
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default AlarmDetailsGraph;
