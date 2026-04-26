// BulkUpload/BulkUpload.jsx
import React from "react";
import BulkUploadForm from "./BulkUploadForm";
import * as XLSX from "xlsx";

const BulkUpload = ({ type }) => {
  // central config object (all in one place)
  const config = {
    meterbulkupload: {
      code: "MM",
      sampleHeaders: [{ METER_ID: "", METER_TYPE: "", MTR_PROTOCOL: "" }],
      fileName: "MeterBulkUpload.xlsx",
    },
    consumerbulkupload: {
      code: "CM",
      sampleHeaders: [{ CONSUMER_ID: "", NAME: "", ADDRESS: "" }],
      fileName: "ConsumerBulkUpload.xlsx",
    },
    networkbulkupload: {
      code: "NW",
      sampleHeaders: [{ NETWORK_ID: "", REGION: "", ZONE: "" }],
      fileName: "NetworkBulkUpload.xlsx",
    },
     networkattributebulkupload: {
      code: "NW",
      sampleHeaders: [{ NETWORK_ID: "", REGION: "", ZONE: "" }],
      fileName: "NetworkAttributeBulkUpload.xlsx",
    },
      consumermeterattributebulkupload: {
      code: "CMAS",
      sampleHeaders: [{ NETWORK_ID: "", REGION: "", ZONE: "" }],
      fileName: "ConsumerMasterAttributeBulkUpload.xlsx",
    },

     fielddevicebulkupload: {
      code: "FDM",
      sampleHeaders: [{ NETWORK_ID: "", REGION: "", ZONE: "" }],
      fileName: "FieldDeviceBulkUpload.xlsx",
    },
     fieldeviceattributebulkupload: {
      code: "FDM",
      sampleHeaders: [{ NETWORK_ID: "", REGION: "", ZONE: "" }],
      fileName: "FieldDeviceAttributeBulkUpload.xlsx",
    },
     simbulkupload: {
      code: "SIM",
      sampleHeaders: [{ NETWORK_ID: "", REGION: "", ZONE: "" }],
      fileName: "SimBulkUpload.xlsx",
    },
    imageidentifierbulkupload: {
      code: "SIM",
      sampleHeaders: [{ NETWORK_ID: "", REGION: "", ZONE: "" }],
      fileName: "ImageIdentifierBulkUpload.xlsx",
    },
  };

  const current = config[type];
  if (!current) return <div>Invalid bulk upload type</div>;

  // common download handler (driven by config)
  const handleDownloadSample = () => {
    const ws = XLSX.utils.json_to_sheet(current.sampleHeaders);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SampleBulkUpload");
    XLSX.writeFile(wb, current.fileName);
  };

  return (
    <div>
      <BulkUploadForm
        bulkuploadtype={current.code}
        handleDownloadSample={handleDownloadSample}
      />
    </div>
  );
};

export default BulkUpload;
