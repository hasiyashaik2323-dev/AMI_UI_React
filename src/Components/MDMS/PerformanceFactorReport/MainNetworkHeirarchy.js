// src/components/NetworkHeirarchy.js
import React, { useState, useEffect } from 'react';
import {
  TreeSelect, Select, Spin, Row, Col, Modal,
  Table, Typography, message, Radio, Form, DatePicker,
  Button,
} from 'antd';
import FloatingFormItem from '../Others/FloatingFormItem';
import AdvanceSearch from '../Others/AdvanceSearch';
import './NetworkHeirarichy.css';

import { useDispatch, useSelector } from 'react-redux';
import {
  setOfficeid, setSubstation, setFeeder, setDtr,
  setConsumerNetwork, setMeterNumber, resetNetwork
} from '../redux/networkSlice';



const { Option } = Select;
const { Link } = Typography;

const MainNetworkHeirarchy = () => {
  const dispatch = useDispatch();
  const {
    officeid, substation, feeder, dtr, consumerNetwork, meterNumber
  } = useSelector((state) => state.network);

  const [officeids, setOfficeids] = useState([]);
  const [substationData, setSubstationData] = useState([]);
  const [feederList, setFeederList] = useState([]);
  const [dtrListData, setDtrListData] = useState([]);
  const [consumerNumberList, setConsumerNumberList] = useState([]);
  const [meterNumberList, setMeterNumberList] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [loadingDependent, setLoadingDependent] = useState(false);
  const [accessToken, setAccessToken] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('');
  const [tableData, setTableData] = useState([]);
  const [loadingQuick, setLoadingQuick] = useState(false);
  const [viewType, setViewType] = useState('network');
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const tokenUrl = '/api/server2/MDMS-0.0.1/oauth/token';
  const quickSearchUrl = '/api/server5/MDMS-0.0.1/WS/getQuickFindData?userid=karthik1';
  const officeHierarchyUrl = '/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik';

  const url = `/api/server5/MDMS-0.0.1/WS/getSubstationList`;
  const url1 = '/api/server5/MDMS-0.0.1/WS/getFeederList';
  const url2 = '/api/server5/MDMS-0.0.1/WS/getDtrList';
  const url3 = '/api/server5/MDMS-0.0.1/WS/getConsumerNumberList';
  const url4 = '/api/server5/MDMS-0.0.1/WS/getMeterNumberList';

  const renameKeys = (data, keyMap) => data.map((item) => {
    const newItem = {
      [keyMap.title]: item.text,
      [keyMap.value]: item.id,
      [keyMap.code]: item.code,
    };
    if (item.inc) {
      newItem[keyMap.children] = renameKeys(item.inc, keyMap);
    }
    return newItem;
  });

  const keyMap = {
    title: 'title',
    children: 'children',
    value: 'value',
    code: 'code',
  };

  useEffect(() => {
    const fetchTokenAndOffice = async () => {
      try {
        const tokenRes = await fetch(tokenUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            grant_type: 'password',
            username: 'Admin',
            password: 'Admin@123',
            client_id: 'fooClientId',
            client_secret: 'secret',
          }),
        });

        if (!tokenRes.ok) throw new Error('Token fetch failed');
        const tokenData = await tokenRes.json();
        setAccessToken(tokenData.access_token);

        const headers = { Authorization: `Bearer ${tokenData.access_token}` };
        const officeRes = await fetch(officeHierarchyUrl, { headers });
        const officeData = await officeRes.json();
        const transformed = renameKeys([officeData.officetree], keyMap);
        setOfficeids(transformed);

        if (transformed[0]?.value && !officeid) {
          dispatch(setOfficeid(transformed[0].value));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingOffice(false);
      }
    };

    fetchTokenAndOffice();
  }, []);

  useEffect(() => {
    if (!officeid || !accessToken) return;

    const fetchAll = async () => {
      setLoadingDependent(true);
      try {
        const headers = { Authorization: `Bearer ${accessToken}` };
        const [sub, feed, dtrRes, cons, meter] = await Promise.all([
          fetch(`${url}?OfficeId=${officeid}`, { headers }),
          fetch(`${url1}?OfficeId=${officeid}`, { headers }),
          fetch(`${url2}?OfficeId=${officeid}`, { headers }),
          fetch(`${url3}?OfficeId=${officeid}`, { headers }),
          fetch(`${url4}?OfficeId=${officeid}`, { headers }),
        ]);
        setSubstationData((await sub.json()).data || []);
        setFeederList((await feed.json()).data || []);
        setDtrListData((await dtrRes.json()).data || []);
        setConsumerNumberList((await cons.json()).data || []);
        setMeterNumberList((await meter.json()).data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingDependent(false);
      }
    };

    fetchAll();
  }, [officeid, accessToken]);

  useEffect(() => {
    if (!substation || !accessToken || !officeid) return;

    const fetchBySelection = async () => {
      setLoadingDependent(true);
      try {
        const headers = { Authorization: `Bearer ${accessToken}` };
        const feed = await fetch(`${url1}?OfficeId=${officeid}&networkid=${substation}`, { headers });
        setFeederList((await feed.json()).data || []);

        if (feeder) {
          const dtrRes = await fetch(`${url2}?OfficeId=${officeid}&networkid=${feeder}`, { headers });
          setDtrListData((await dtrRes.json()).data || []);
        }

        if (feeder && dtr) {
          const cons = await fetch(`${url3}?OfficeId=${officeid}&DtrNetworkId=${dtr}&FeederNetworkId=${feeder}`, { headers });
          setConsumerNumberList((await cons.json()).data || []);

          console.log(cons)
        }

        if (feeder && dtr && consumerNetwork) {
          const meter = await fetch(`${url4}?OfficeId=${officeid}&DtrNetworkId=${dtr}&FeederNetworkId=${feeder}&ConsumerNetworkId=${consumerNetwork}`, { headers });
          setMeterNumberList((await meter.json()).data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingDependent(false);
      }
    };

    fetchBySelection();
  }, [substation, feeder, dtr, consumerNetwork, accessToken]);

  const handleQuickSearchClick = async () => {
    setIsModalOpen(true);
    setModalType('quick');
    setLoadingQuick(true);
    try {
      const token = await fetchToken();
      const res = await fetch(quickSearchUrl, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setTableData(data.data || []);
    } catch (err) {
      console.error(err.message);
      message.error('Quick search failed.');
    } finally {
      setLoadingQuick(false);
    }
  };

  const fetchToken = async () => {
    const res = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'password',
        username: 'Admin',
        password: 'Admin@123',
        client_id: 'fooClientId',
        client_secret: 'secret',
      }),
    });
    if (!res.ok) throw new Error('Auth failed');
    const data = await res.json();
    return data.access_token;
  };

  const columns = [
    {
      title: 'Meter Number',
      dataIndex: 'MeterNumber',
      key: 'MeterNumber',
      render: (html, record) => {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        const text = tempDiv.textContent || tempDiv.innerText || '';
        return (
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              dispatch(setOfficeid(record.OfficeId));
              dispatch(setSubstation(record.SubNetworkId));
              dispatch(setFeeder(record.FeederNetworkId));
              dispatch(setDtr(record.DtrNetworkId));
              dispatch(setConsumerNetwork(record.ConsumerNetworkId));
              dispatch(setMeterNumber(text));
              setIsModalOpen(false);
            }}
          >
            {text}
          </a>
        );
      },
    },
    { title: 'Substation', dataIndex: 'Substation', key: 'Substation' },
    { title: 'Feeder', dataIndex: 'Feeder', key: 'Feeder' },
    { title: 'DTR', dataIndex: 'DTR', key: 'DTR' },
    { title: 'Office Name', dataIndex: 'OfficeName', key: 'OfficeName' },
    { title: 'Customer Name', dataIndex: 'CustomerName', key: 'CustomerName' },
  ];

 return (
  <div className="containers" style={{ padding: '5px' }}>
    {/* Radio Group for View Type */}
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
      }}
    >
      <Radio.Group
        onChange={(e) => setViewType(e.target.value)}
        value={viewType}
      >
        <Radio value="office">Office</Radio>
        <Radio value="network">Network</Radio>
      </Radio.Group>
    </div>

    {loadingOffice ? (
      <Spin tip="Loading Network Hierarchy..." />
    ) : viewType === 'office' ? (
      // === Office Only View ===
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="Office" value={officeid}>
            <TreeSelect
              style={{ width: '100%' }}
              value={officeid}
              dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
              treeData={officeids}
              placeholder=""
              treeDefaultExpandAll
              showSearch
              onChange={(value) => {
                dispatch(resetNetwork());
                dispatch(setOfficeid(value));
              }}
            />
          </FloatingFormItem>
        </Col>
         <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="From Date" value={fromDate}>
            <DatePicker
              value={fromDate}
              onChange={(date) => setFromDate(date)}
              format="YYYY-MM-DD"
              className="network-select"
            />
          </FloatingFormItem>
          
        </Col>
         <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="To Date" value={toDate}>
            <DatePicker
              value={toDate}
              onChange={(date) => setToDate(date)}
              format="YYYY-MM-DD"
              className="network-select"
            />
          </FloatingFormItem>
         </Col>
      </Row>
    ) : (
      // === Network View ===
      <>
        {/* First Row: Office, Substation, Feeder, DTR */}
        <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 20 }}>
          <Col xs={24} sm={12} md={6}>
            <FloatingFormItem label="Office" value={officeid}>
              <TreeSelect
                style={{ width: '100%' }}
                value={officeid}
                dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                treeData={officeids}
                placeholder=""
                treeDefaultExpandAll
                showSearch
                onChange={(value) => {
                  dispatch(resetNetwork());
                  dispatch(setOfficeid(value));
                }}
              />
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <FloatingFormItem label="Substation" value={substation}>
              <Select
                style={{ width: '100%' }}
                value={substation}
                placeholder=""
                showSearch
                loading={loadingDependent}
                onChange={(val) => {
                  dispatch(setSubstation(val));
                  dispatch(setFeeder(''));
                  dispatch(setDtr(''));
                  dispatch(setConsumerNetwork(''));
                  dispatch(setMeterNumber(''));
                }}
              >
                {substationData.map((item) => (
                  <Option key={item.ID} value={item.ID}>{item.NetworkName}</Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <FloatingFormItem label="Feeder" value={feeder}>
              <Select
                style={{ width: '100%' }}
                value={feeder}
                placeholder=""
                showSearch
                loading={loadingDependent}
                onChange={(val) => {
                  dispatch(setFeeder(val));
                  dispatch(setDtr(''));
                  dispatch(setConsumerNetwork(''));
                  dispatch(setMeterNumber(''));
                }}
              >
                {feederList.map((item) => (
                  <Option key={item.ID} value={item.ID}>{item.NetworkName}</Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <FloatingFormItem label="DTR" value={dtr}>
              <Select
                style={{ width: '100%' }}
                value={dtr}
                placeholder=""
                showSearch
                loading={loadingDependent}
                onChange={(val) => {
                  dispatch(setDtr(val));
                  dispatch(setConsumerNetwork(''));
                  dispatch(setMeterNumber(''));
                }}
              >
                {dtrListData.map((item) => (
                  <Option key={item.ID} value={item.ID}>{item.NetworkName}</Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>
        </Row>

        {/* Second Row: Consumer Network, Meter Number */}
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={6}>
            <FloatingFormItem label="Meter Number" value={meterNumber}>
              <Select
                style={{ width: '100%' }}
                value={meterNumber}
                placeholder=""
                showSearch
                loading={loadingDependent}
                onChange={(val) => dispatch(setMeterNumber(val))}
              >
                {meterNumberList.map((item) => (
                  <Option key={item.ID} value={item.ID}>{item.NetworkName}</Option>
                ))}
              </Select>
            </FloatingFormItem>
             </Col>
            <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="From Date" value={fromDate}>
            <DatePicker
              value={fromDate}
              onChange={(date) => setFromDate(date)}
              format="YYYY-MM-DD"
              className="network-select"
            />
          </FloatingFormItem>
          
        </Col>
         <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="To Date" value={toDate}>
            <DatePicker
              value={toDate}
              onChange={(date) => setToDate(date)}
              format="YYYY-MM-DD"
              className="network-select"
            />
          </FloatingFormItem>
         </Col>

            
          
        </Row>
      </>
    )}

    {/* Modal for Quick/Advance Search */}
    <Modal
      title={modalType === 'quick' ? 'Quick Search Results' : 'Advance Search'}
      open={isModalOpen}
      onCancel={() => setIsModalOpen(false)}
      footer={null}
      width={1000}
    >
      {modalType === 'quick' ? (
        <Table
          dataSource={tableData}
          columns={columns}
          rowKey="ID"
          loading={loadingQuick}
          pagination={{ pageSize: 5 }}
        />
      ) : (
        <AdvanceSearch />
      )}
    </Modal>
  </div>
);

};

export default MainNetworkHeirarchy ;
