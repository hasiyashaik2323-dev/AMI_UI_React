// src/components/NetworkHeirarchy.js
import React, { useState, useEffect } from "react";
import {
  Select,
  Spin,
  Row,
  Col,
  message,
  Radio,
  DatePicker,
  Button,
  Table,
  Pagination 
} from "antd";
import FloatingFormItem from "../Others/FloatingFormItem";
import dayjs from "dayjs";

const { Option } = Select;

// 🔹 API URLs
const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
const substationUrl = "/api/server5/MDMS-0.0.1/WS/getSubstationList";
const feederUrl = "/api/server5/MDMS-0.0.1/WS/getFeederList";
const dtrUrl = "/api/server5/MDMS-0.0.1/WS/getDtrList";

const circleUrl = `/api/server6/MDMS-0.0.1/WS/OfficeHierarchy/getCircle`;
const divisionUrl = (circleId) =>
  `/api/server6/MDMS-0.0.1/WS/OfficeHierarchy/getDivisionByOffice?OfficeId=${circleId}`;
const subDivisionUrl = (divisionId) =>
  `/api/server6/MDMS-0.0.1/WS/OfficeHierarchy/getSubDivisionByOffice?OfficeId=${divisionId}`;
const dtrEnergyUrl = `/api/server6/MDMS-0.0.1/WS/EnergyAudit/getDTREnergyBalanceReport`;

// 🔹 Utility: Generate OAuth token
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

  if (!tokenRes.ok) throw new Error("Token fetch failed");
  const tokenData = await tokenRes.json();
  if (tokenData.access_token) return tokenData.access_token;

  throw new Error("Failed to generate token");
};

const DtrEnergyBalance = () => {
  const [token, setToken] = useState(null);

  // ✅ Hierarchy states
  const [circleData, setCircleData] = useState([]);
  const [divisionData, setDivisionData] = useState([]);
  const [subDivisionData, setSubDivisionData] = useState([]);

  const [circle, setCircle] = useState("");
  const [division, setDivision] = useState("");
  const [subDivision, setSubDivision] = useState("");

  // ✅ Network hierarchy
  const [substationData, setSubstationData] = useState([]);
  const [feederList, setFeederList] = useState([]);
  const [dtrListData, setDtrListData] = useState([]);
  const [substation, setSubstation] = useState("");
  const [feeder, setFeeder] = useState("");
  const [dtr, setDtr] = useState("");

  // ✅ Dynamic office id → from circle/division/subdivision
  const getCurrentOfficeId = () => subDivision || division || circle;

  // ✅ Loading states
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [loadingDependent, setLoadingDependent] = useState(false);

  // ✅ Radio & Date states
  const [mode, setMode] = useState("daily"); // "daily" | "monthly"
  const [dailyDate, setDailyDate] = useState(null);
  const [monthlyDate, setMonthlyDate] = useState(null);
  // ✅ Table + Pagination states
  const [tableData, setTableData] = useState([]);
  const [loadingTable, setLoadingTable] = useState(false);

  const [totalEntries, setTotalEntries] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);


  const resetNetwork = () => {
    setSubstation("");
    setFeeder("");
    setDtr("");
    setSubstationData([]);
    setFeederList([]);
    setDtrListData([]);
  };

  /* -------------------------------------------------------------------------- */
  /*                                FETCH TOKEN                                 */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    const getToken = async () => {
      try {
        const tok = await fetchToken();
        setToken(tok);
      } catch (err) {
        console.error("Error generating token:", err);
        message.error("Failed to generate token");
      }
    };
    getToken();
  }, []);

  /* -------------------------------------------------------------------------- */
  /*                                FETCH CIRCLE                                */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    if (!token) return;

    const fetchCircles = async () => {
      try {
        setLoadingOffice(true);
        const res = await fetch(circleUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.status) setCircleData(data.data);
        else message.error("Failed to load circles");
      } catch (error) {
        console.error("Error fetching circles:", error);
      } finally {
        setLoadingOffice(false);
      }
    };

    fetchCircles();
  }, [token]);

  /* -------------------------------------------------------------------------- */
  /*                            FETCH DIVISION/SUBDIV                           */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    if (!circle || !token) return;
    const fetchDivisions = async () => {
      try {
        setLoadingDependent(true);
        const res = await fetch(divisionUrl(circle), {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.status) setDivisionData(data.data);
        else setDivisionData([]);
      } catch (error) {
        console.error("Error fetching divisions:", error);
      } finally {
        setLoadingDependent(false);
      }
    };
    fetchDivisions();
  }, [circle, token]);

  useEffect(() => {
    if (!division || !token) return;
    const fetchSubDivisions = async () => {
      try {
        setLoadingDependent(true);
        const res = await fetch(subDivisionUrl(division), {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.status) setSubDivisionData(data.data);
        else setSubDivisionData([]);
      } catch (error) {
        console.error("Error fetching subdivisions:", error);
      } finally {
        setLoadingDependent(false);
      }
    };
    fetchSubDivisions();
  }, [division, token]);

  /* -------------------------------------------------------------------------- */
  /*                       FETCH SUBSTATION → FEEDER → DTR                      */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    const officeId = getCurrentOfficeId();
    if (!officeId || !token) return;

    const fetchSubstations = async () => {
      try {
        setLoadingDependent(true);
        const headers = { Authorization: `Bearer ${token}` };

        const sub = await fetch(`${substationUrl}?OfficeId=${officeId}`, {
          headers,
        });
        setSubstationData((await sub.json()).data || []);
      } catch (err) {
        console.error("Error fetching substations:", err);
      } finally {
        setLoadingDependent(false);
      }
    };

    fetchSubstations();
  }, [circle, division, subDivision, token]);

  useEffect(() => {
    const officeId = getCurrentOfficeId();
    if (!substation || !officeId || !token) return;

    const fetchFeeders = async () => {
      try {
        setLoadingDependent(true);
        const headers = { Authorization: `Bearer ${token}` };

        const feed = await fetch(
          `${feederUrl}?OfficeId=${officeId}&networkid=${substation}`,
          { headers }
        );
        setFeederList((await feed.json()).data || []);
      } catch (err) {
        console.error("Error fetching feeders:", err);
      } finally {
        setLoadingDependent(false);
      }
    };

    fetchFeeders();
  }, [substation, circle, division, subDivision, token]);

  useEffect(() => {
    const officeId = getCurrentOfficeId();
    if (!feeder || !officeId || !token) return;

    const fetchDtrs = async () => {
      try {
        setLoadingDependent(true);
        const headers = { Authorization: `Bearer ${token}` };

        const dtrRes = await fetch(
          `${dtrUrl}?OfficeId=${officeId}&networkid=${feeder}`,
          { headers }
        );
        setDtrListData((await dtrRes.json()).data || []);
      } catch (err) {
        console.error("Error fetching DTRs:", err);
      } finally {
        setLoadingDependent(false);
      }
    };

    fetchDtrs();
  }, [feeder, circle, division, subDivision, token]);

  /* -------------------------------------------------------------------------- */
  /*                         FETCH DTR ENERGY BALANCE                           */
  /* -------------------------------------------------------------------------- */
  const fetchDtrEnergyBalance = async () => {
  const officeId = getCurrentOfficeId();
  if (!token) {
    message.warning("Please select Circle/Division/Subdivision");
    return;
  }

  try {
    setLoadingTable(true);

    const params = new URLSearchParams({
      Date:
        mode === "daily"
          ? dayjs(dailyDate).format("DD-MMM-YYYY")
          : dayjs(monthlyDate).startOf("month").format("DD-MMM-YYYY"),
      Month:
        mode === "daily"
          ? dayjs(dailyDate).format("MMM-YYYY")
          : dayjs(monthlyDate).format("MMM-YYYY"),
      Network: dtr || feeder || substation || "ALL",
      Office: "100-0",   // ✅ now dynamic
      ReportType: mode === "daily" ? "Daily" : "Monthly",
    });

    const res = await fetch(`${dtrEnergyUrl}?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    if (data.status && Array.isArray(data.data)) {
      setTableData(data.data);
      setTotalEntries(data.data.length);   // ✅ calculate here
      setCurrentPage(1); // reset to first page
    } else {
      setTableData([]);
      setTotalEntries(0);
      message.error("No records found");
    }
  } catch (err) {
    console.error("Error fetching DTR energy balance:", err);
    message.error("Failed to fetch report");
  } finally {
    setLoadingTable(false);
  }
};


  /* -------------------------------------------------------------------------- */
  /*                                   TABLE                                    */
  /* -------------------------------------------------------------------------- */
  const columns = Object.keys(tableData[0] || {}).map((key) => ({
    title: key,
    dataIndex: key,
    key,
    render: (text) =>
      typeof text === "string" && text.includes("<a")
        ? <span dangerouslySetInnerHTML={{ __html: text }} />
        : text,
  }));

  const renderFooter = () => {
    const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalEntries);
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0px",
        }}
      >
        <div>{`Showing entries ${start} to ${end} of ${totalEntries}`}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Pagination
            simple
            current={currentPage}
            pageSize={pageSize}
            total={totalEntries}
            onChange={(page) => setCurrentPage(page)}
          />
          <Select
            size="small"
            value={pageSize}
            onChange={(value) => {
              setPageSize(value);
              setCurrentPage(1);
            }}
            getPopupContainer={(triggerNode) => triggerNode.parentNode}
          >
            <Option value={10}>10 / page</Option>
            <Option value={20}>20 / page</Option>
            <Option value={30}>30 / page</Option>
            <Option value={50}>50 / page</Option>
          </Select>
        </div>
      </div>
    );
  };

  /* -------------------------------------------------------------------------- */
  /*                                   RENDER                                   */
  /* -------------------------------------------------------------------------- */
  return (
    <div style={{ padding: 16 }}>
      {loadingOffice ? (
        <Spin tip="Loading Network Hierarchy..." />
      ) : (
        <>
          {/* 🔹 Circle → Division → Subdivision */}
          <Row gutter={16} style={{ marginBottom: 20 }}>
            <Col span={8}>
              <FloatingFormItem label="Circle" value={circle}>
                <Select
                  value={circle}
                  style={{ width: "100%" }}
                  showSearch
                  loading={loadingDependent}
                  onChange={(val) => {
                    setCircle(val);
                    setDivision("");
                    setSubDivision("");
                    resetNetwork();
                  }}
                >
                  {circleData.map((item) => (
                    <Option key={item.ID} value={item.ID}>
                      {item.OfficeName}
                    </Option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>

            <Col span={8}>
              <FloatingFormItem label="Division" value={division}>
                <Select
                  value={division}
                  style={{ width: "100%" }}
                  showSearch
                  loading={loadingDependent}
                  onChange={(val) => {
                    setDivision(val);
                    setSubDivision("");
                    resetNetwork();
                  }}
                >
                  {divisionData.map((item) => (
                    <Option key={item.ID} value={item.ID}>
                      {item.OfficeName}
                    </Option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>

            <Col span={8}>
              <FloatingFormItem label="Subdivision" value={subDivision}>
                <Select
                  value={subDivision}
                  style={{ width: "100%" }}
                  showSearch
                  loading={loadingDependent}
                  onChange={(val) => {
                    setSubDivision(val);
                    resetNetwork();
                  }}
                >
                  {subDivisionData.map((item) => (
                    <Option key={item.ID} value={item.ID}>
                      {item.OfficeName}
                    </Option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>
          </Row>

          {/* 🔹 Substation → Feeder → DTR */}
          <Row gutter={16} style={{ marginBottom: 20 }}>
            <Col span={8}>
              <FloatingFormItem label="Substation" value={substation}>
                <Select
                  value={substation}
                  style={{ width: "100%" }}
                  showSearch
                  loading={loadingDependent}
                  onChange={(val) => {
                    setSubstation(val);
                    setFeeder("");
                    setDtr("");
                  }}
                >
                  {substationData.map((item) => (
                    <Option key={item.ID} value={item.ID}>
                      {item.NetworkName}
                    </Option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>

            <Col span={8}>
              <FloatingFormItem label="Feeder" value={feeder}>
                <Select
                  value={feeder}
                  style={{ width: "100%" }}
                  showSearch
                  loading={loadingDependent}
                  onChange={(val) => {
                    setFeeder(val);
                    setDtr("");
                  }}
                >
                  {feederList.map((item) => (
                    <Option key={item.ID} value={item.ID}>
                      {item.NetworkName}
                    </Option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>

            <Col span={8}>
              <FloatingFormItem label="DTR" value={dtr}>
                <Select
                  value={dtr}
                  style={{ width: "100%" }}
                  showSearch
                  loading={loadingDependent}
                  onChange={setDtr}
                >
                  {dtrListData.map((item) => (
                    <Option key={item.ID} value={item.ID}>
                      {item.NetworkName}
                    </Option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>
          </Row>

          {/* 🔹 Daily / Monthly Selection with Date */}
          <Row gutter={16} style={{ marginBottom: 20 }}>
            <Col span={8} style={{display:'flex',justifyContent:'center'}}>
              <Radio.Group
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                <Radio value="daily">Daily</Radio>
                <Radio value="monthly">Monthly</Radio>
              </Radio.Group>
            </Col>

            <Col span={8}>
              <FloatingFormItem
                label={mode === "daily" ? "Select Date" : "Select Month"}
                value={mode === "daily" ? dailyDate : monthlyDate}
                required
              >
                <DatePicker
                  picker={mode === "daily" ? "date" : "month"}
                  format={mode === "daily" ? "DD-MMM-YYYY" : "MMM-YYYY"}
                  style={{ width: "100%" }}
                  value={
                    mode === "daily"
                      ? dailyDate
                        ? dayjs(dailyDate)
                        : null
                      : monthlyDate
                      ? dayjs(monthlyDate)
                      : null
                  }
                  onChange={(date, dateString) => {
                    if (mode === "daily") {
                      setDailyDate(dateString);
                    } else {
                      setMonthlyDate(dateString);
                    }
                  }}
                />
              </FloatingFormItem>
            </Col>
            <Col span={8} style={{display:'flex',justifyContent:'center'}}>
              <Button
                type="primary"
                className="mdms-export-buttons"
                onClick={fetchDtrEnergyBalance}
                disabled={
                  (mode === "daily" && !dailyDate) ||
                  (mode === "monthly" && !monthlyDate)
                }
              >
                Get Report
              </Button>
            </Col>
          </Row>

          {/* 🔹 Report Table */}
          <Table
            dataSource={tableData}
            columns={columns}
            rowKey="SNo"
            loading={loadingTable}
            className="custom-pagination-table"
            scroll={{ x: "max-content" }}
            footer={renderFooter}
            bordered
            pagination={false}
          />
        </>
      )}
    </div>
  );
};

export default DtrEnergyBalance;