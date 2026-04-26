// src/components/NetworkHeirarchy.js
import React, { useState, useEffect } from 'react';
import {
  TreeSelect, Select, Spin, Row, Col, Modal,
  Table, Typography, message, Radio
} from 'antd';
import FloatingFormItem from '../Others/FloatingFormItem';
import AdvanceSearch from '../Others/AdvanceSearch';
import './NetworkHeirarichy.css';

import { useDispatch, useSelector } from 'react-redux';
import {
  setOfficeid, setSubstation, setFeeder, setDtr,
  setConsumerNetwork, setMeterNumber, resetNetwork, setViewType
} from '../redux/networkSlice';

const { Option } = Select;
const { Link } = Typography;

const NetworkHeirarchy = () => {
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
  const viewType = useSelector((state) => state.network.viewType);  

  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';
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
    <div style={{ padding: '5px' }}  className="containers">

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <Radio.Group
            onChange={(e) => dispatch(setViewType(e.target.value))}
            value={viewType}
          >
            <Radio value="office">Office</Radio>
            <Radio value="network">Network</Radio>
          </Radio.Group>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <Link onClick={handleQuickSearchClick}>Quick Find</Link>
          <Link onClick={() => (setModalType('advance'), setIsModalOpen(true))}>Advance Search</Link>
          <Link onClick={() => dispatch(resetNetwork())}>Reset</Link>
        </div>
      </div>


      {loadingOffice ? (
        <Spin tip="Loading Network Hierarchy..." />
      ) : viewType === 'office' ? (
        // === Office Only View ===
        <Row gutter={[16, 16]} wrap align="middle">
          <Col xs={24} sm={12} md={8}>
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
        </Row>
      ) : (
        <>
          <Row gutter={[16, 16]} wrap align="middle" style={{ marginBottom: 20 }}>
            <Col xs={24} sm={12} md={8}>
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

            <Col xs={24} sm={12} md={8}>
              <FloatingFormItem label="Substation" value={substation}>
                <Select
                  value={substation}
                  placeholder=""
                  style={{ width: '100%' }}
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

            <Col xs={24} sm={12} md={8}>
              <FloatingFormItem label="Feeder" value={feeder}>
                <Select
                  value={feeder}
                  placeholder=""
                  style={{ width: '100%' }}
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
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8}>
              <FloatingFormItem label="DTR" value={dtr}>
                <Select
                  value={dtr}
                  placeholder=""
                  style={{ width: '100%' }}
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

            <Col xs={24} sm={12} md={8}>
              <FloatingFormItem label="Consumer Number" value={consumerNetwork}>
                <Select
                  value={consumerNetwork}
                  placeholder=""
                  style={{ width: '100%' }}
                  showSearch
                  loading={loadingDependent}
                  onChange={(val) => {
                    dispatch(setConsumerNetwork(val));
                    dispatch(setMeterNumber(''));
                  }}
                >
                  {consumerNumberList.map((item) => (
                    <Option key={item.ID} value={item.ID}>{item.NetworkName}</Option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <FloatingFormItem label="Meter Number" value={meterNumber}>
                <Select
                  value={meterNumber}
                  placeholder=""
                  style={{ width: '100%' }}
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
          </Row>
        </>
      )}

      <Modal
        title={modalType === 'quick' ? 'Quick Search Results' : 'Advance Search'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={1000}
      >
        {modalType === 'quick' ? (
          <Table dataSource={tableData} columns={columns} rowKey="ID" loading={loadingQuick} pagination={{ pageSize: 5 }} />
        ) : (
          <AdvanceSearch />
        )}
      </Modal>
    </div>
  );
};

export default NetworkHeirarchy;