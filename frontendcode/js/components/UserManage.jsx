"use strict";

import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import React, { StrictMode, useMemo, useState } from "react";

const rowSelection = {
  mode: "multiRow",
  headerCheckbox: false,
};

const UserManage = () => {
  const [rowData, setRowData] = useState([
    {
      name: "RMS",
      username: "rms",
      dashboard: true,
      request_for_access: false,
      my_request: false,
      approve_request: false,
      app_log: false,
    },
  ]);

  const [columnDefs, setColumnDefs] = useState([
    { field: "name", headerName: "Name", filter: "agTextColumnFilter", floatingFilter: true },
    { field: "username", filter: "agTextColumnFilter", floatingFilter: true },
    { field: "dashboard", editable: false },
    { field: "request_for_access" },
    { field: "my_request" },
    { field: "approve_request" },
    { field: "app_log" },
  ]);

  const defaultColDef = useMemo(() => {
    return {
      filter: "agNumberColumnFilter",
      //filter: "agTextColumnFilter",
      //floatingFilter: true,
      editable: true,
    };
  }, []);

  return (
    <div
      className={
        "ag-theme-quartz"
      }
      style={{ width: "100%", height: "90vh" }}
    >
      <AgGridReact
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        rowSelection={rowSelection}
        pagination={true}
        paginationPageSize={10}
        paginationPageSizeSelector={[10, 25, 50]}
      />
    </div>
  );
};
export default UserManage;