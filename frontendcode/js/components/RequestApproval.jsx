import React, {
  useCallback,
  useMemo,
  useState,
  useEffect,
  useRef
} from "react";
//import ReactDOM from 'react-dom';
import { AgGridReact } from "ag-grid-react";
import "ag-grid-charts-enterprise";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
//import axios from "axios";
import { obj } from "../services/Service";
import Button from "./Button";
import { toast } from "react-toastify";
import { logObj } from '../utility/Logging';

const ApproveRequest = () => {
    const gridRef = useRef(null);
    //console.log('gridRef',gridRef);
  const containerStyle = useMemo(() => ({ width: "100%", height: "50vh" }), []);
  const gridStyle = useMemo(() => ({ width: "100%", height: "50vh" }), []);
  const [rowData, setRowData] = useState();
  const [actionVal, setAction] = useState('');
  /*const [columnDefs, setColumnDefs] = useState([
    { field: "user_id", headerName: "User ID", hide: true },
    { field: "username", headerName: "Username", rowGroup: true, hide: true },
    { field: "access_action_id", headerName: "access_action_id", hide: true },
    { field: "action", headerName: "Request For", cellStyle: {textAlign: 'left'} },
    { field: "request_datetime", headerName: "Request Date", cellStyle: {textAlign: 'left'} },
    { field: "status", hide: true },
    { field: "status_val", headerName: "Status" }
  ]);*/
  const columnDefs = [
    { field: "user_id", headerName: "User ID", hide: true },
    { field: "username", headerName: "Username", rowGroup: true, hide: true },
    { field: "access_action_id", headerName: "access_action_id", hide: true },
    { field: "action", headerName: "Request For", cellStyle: {textAlign: 'left'} },
    { field: "request_datetime", headerName: "Request Date", cellStyle: {textAlign: 'left'} },
    { field: "status", hide: true },
    { field: "status_val", headerName: "Status" }
  ];
  const defaultColDef = useMemo(() => {
    return {
      flex: 1,
      minWidth: 100,
    };
  }, []);
  const autoGroupColumnDef = useMemo(() => {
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
  }, []);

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
  useEffect(() => {
    //console.log('actionValeee',actionVal);
    obj
    .postMethod(import.meta.env.VITE_BASE_URL + "getAccessRequest", {
      //limit: paginationModel.pageSize,
      //offset: paginationModel.page * paginationModel.pageSize,
    })
      //.then((resp) => {console.log('resp',resp.data.data); resp.data.data.json();})
      .then((resp) => { setRowData(resp.data.data)});
  }, [actionVal]);


  const setActionVal = (actionVal) => {
    setAction(actionVal);
    //console.log('actionVal',actionVal);
  }


  const isRowSelectable = useCallback((para) => {
    return !!para.data && para.data.status !== 1;
  }, []);



  const handleClick = async (field) => {
    //console.log('field',field);
    const selectedNodes = gridRef.current.api.getSelectedNodes(); //gridRef.getSelectedNodes();
    const selectedData = selectedNodes.map((node) => node.data);
    //console.log("selected row data", selectedData);
    //console.log("requ appro field", field);
    let reqObj = {};
    reqObj.action = field;
    reqObj.url = 'eventAction';
    //reqObj.type = 'INFO';
    reqObj.data = selectedData;

        await obj
          .postMethod(import.meta.env.VITE_BASE_URL + reqObj.url, reqObj)
          .then((response) => {
            //console.log("App Req Resp", response); //JSON.parse(response.config.data).data
            
            //Start - Entry in logs
            let logEntryObj = {};
            logEntryObj.action = reqObj.action;
            logEntryObj.type = "INFO";
            logEntryObj.action_source = "USER";
            logEntryObj.message = response.data.msg; //(response.data.status === 400) ? response.data.msg : "Action " + reqObj.action +" successfully taken against "+JSON.stringify(JSON.parse(response.config.data).data);
            //logEntryObj.message = logEntryObj.message.replaceAll("'", "&quot;");
            logEntryObj.response = `${JSON.stringify(response)}`;
            //logEntryObj.response = logEntryObj.response.replaceAll("'", "&quot;");
            logObj.setLog(logEntryObj);
            //End - Entry in logs

            let toastMsgArr = logEntryObj.message.split('=>');
            setActionVal(field);
            toast.success(
              //logEntryObj.message,
              <ul>
                {
                  toastMsgArr.map(function(toastMsg, i) {
                    if(toastMsg !== undefined && toastMsg !== '' && i > 0) {
                      return <p key={i}><li>{toastMsg}</li></p>  //<b>{i+1}:</b>
                    }
                  })
                }
              </ul>,
              //.replaceAll("&quot;","'"),
              //logData,
              {
                style: {width: '500px', height: '100px', textAlign: 'left', verticalAlign: 'top'},
                position: toast.POSITION.BOTTOM_RIGHT,
                autoClose: 4000,
              }
            );
          })
          .catch((error) => {
            //Start - Entry in logs
            let logEntryObj = {};
            logEntryObj.action = reqObj.action;
            logEntryObj.type = "ERROR";
            logEntryObj.action_source = "USER";
            logEntryObj.message = "Error: "+error;
            logEntryObj.response = `${JSON.stringify(error)}`;
            logObj.setLog(logEntryObj);
            //End - Entry in logs
            /*logObj.logUserRiskAction(
              "response",
              params.row.strategy_name,
              reqBody.mode === 1 ? "startApp" : type,
              "Error : " + error.response.data.msg
            );*/
            //console.log(error);
            toast.error(error, {
              autoClose: 3000,
            });
          });
      };
  return (
    <div style={containerStyle}>
        <div style={{"textAlign":"left", "marginBottom": "10px", "marginTop": "10px", "marginLeft": "10px"}}>
            <Button setActionVal={setActionVal} params={{"colDef":{"field":"APPROVE_REQUEST","headerName":"APPROVE"}}}  handleClick={handleClick} />
        </div>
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
          autoGroupColumnDef={autoGroupColumnDef}
          rowSelection={"multiple"}
          suppressRowClickSelection={true}
          suppressAggFuncInHeader={true}
          //pagination={true}
          //paginationAutoPageSize={true}
          //paginateChildRows={true}
          groupSelectsChildren={true}
          groupDefaultExpanded={1}
          rowClassRules={rowClassRules}
          isRowSelectable={isRowSelectable}
          //onGridReady={onGridReady}
          //onRowClicked={onRowClicked}
        />
      </div>
    </div>
  );
};
export default ApproveRequest;