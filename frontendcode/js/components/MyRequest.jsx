import React, {  useMemo,  useState,  useEffect,  useRef } from "react"; //useCallback
//import ReactDOM from 'react-dom';
import { AgGridReact } from "ag-grid-react";
import "ag-grid-charts-enterprise";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
//import axios from "axios";
import { obj } from "../services/Service";
//import Button from "./Button";

const MyRequest = () => {
    const gridRef = useRef(null);
    //console.log('gridRef',gridRef);
  const containerStyle = useMemo(() => ({ width: "100%", height: "50vh" }), []);
  const gridStyle = useMemo(() => ({ width: "100%", height: "50vh" }), []);
  const [rowData, setRowData] = useState();
  //const [actionVal, setAction] = useState('');
  /*const [columnDefs, setColumnDefs] = useState([
    { field: "action", headerName: "Request For", cellStyle: {textAlign: 'left'} },
    { field: "request_datetime", headerName: "Request Date", cellStyle: {textAlign: 'left'} },
    { field: "status_val", headerName: "Status" }    
  ]);*/
  const columnDefs = [
    { field: "action", headerName: "Request For", cellStyle: {textAlign: 'left'} },
    { field: "request_datetime", headerName: "Request Date", cellStyle: {textAlign: 'left'} },
    { field: "status_val", headerName: "Status" }    
  ];
  const defaultColDef = useMemo(() => {
    return {
      flex: 1,
      minWidth: 100,
    };
  }, []);
  
  /*const autoGroupColumnDef = useMemo(() => {
    return {
      headerName: "Username",
      field: "username",
      minWidth: 250,
      cellRenderer: "agGroupCellRenderer",
      cellRendererParams: {
        checkbox: true,
      },
      headerCheckboxSelection: true,
      headerCheckboxSelectionCurrentPageOnly: true,
    };
  }, []);*/

  const rowClassRules = useMemo(() => {
    return {
      // row style function
      "approved_request": (params) => {
        if(params.data !== undefined) {
          //console.log('acparams',params.data.status);
          return params.data.status === 1;
        }
      },
      "unapproved_request": (params) => {
        if(params.data !== undefined) {
          //console.log('iacparams',params.data.status);
          return params.data.status === 0;
        }
      },
      // row style expression
      //"inactive_process": "data.status == 0",
    };
  }, []);

  /*const onGridReady = */ 
  let userInfo = localStorage.getItem("user-info");
  userInfo = JSON.parse(userInfo);
  useEffect(() => {
    //console.log('actionValeee',actionVal);
    obj
    .postMethod(import.meta.env.VITE_BASE_URL + "getAccessRequest", {
        user_id: userInfo.user_id
      //limit: paginationModel.pageSize,
      //offset: paginationModel.page * paginationModel.pageSize,
    })
      //.then((resp) => {console.log('resp',resp.data.data); resp.data.data.json();})
      .then((resp) => {setRowData(resp.data.data)});
  }, [userInfo.user_id]);
  
  /*
  const setActionVal = (actionVal) => {
    setAction(actionVal);
    console.log('actionVal',actionVal);
  }
  

  const isRowSelectable = useCallback((para) => {
    return !!para.data && para.data.status !== 1;
  }, []);
  */

  return (
    <div style={containerStyle}>
        <b><center>My Request</center></b>
      <div
        style={gridStyle}
        className={
          "ag-theme-quartz"
        }
      >
        <AgGridReact
          ref={gridRef}
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          //autoGroupColumnDef={autoGroupColumnDef}
          //rowSelection={"multiple"}
          suppressRowClickSelection={true}
          suppressAggFuncInHeader={true}
          //pagination={true}
          //paginationAutoPageSize={true}
          //paginateChildRows={true}
          //groupSelectsChildren={true}
          //groupDefaultExpanded={1}
          rowClassRules={rowClassRules}
          //isRowSelectable={isRowSelectable}
          //onGridReady={onGridReady}
          //onRowClicked={onRowClicked}
        />
      </div>
      
    </div>
  );
};

export default MyRequest;