import React, {
  useCallback,
  useMemo,
  useState,
  useEffect,
  useRef
} from "react";
//import ReactDOM from 'react-dom';
import { AgGridReact } from "ag-grid-react"; //IRowNode
import "ag-grid-charts-enterprise";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
//import axios from "axios";
import { obj } from "../services/Service"; //authObj
import Button from "./Button";
import { toast } from "react-toastify";
import { logObj } from '../utility/Logging';

const ServerProcess = (props) => {
  const gridRef = useRef(null);
  //console.log('gridRef',gridRef);
  const containerStyle = useMemo(() => ({ width: 700, height: "100%" }), []);
  const gridStyle = useMemo(() => ({ width: 700, height: "100%" }), []);
  const [respData, setRespData] = useState({});
  const [rowData, setRowData] = useState({});
  const [rowDataServer, setRowDataServer] = useState({});
  const [actionVal, setAction] = useState('');
  const [selectedData, setSelectedData] = useState('');
  const [server_name_key, setServerNameKey] = useState('');
  const [exchange_key, setExchangeKey] = useState('');
  const [rack_key, setRackKey] = useState('');
  const [process_name_key, setProcessNameKey] = useState('');
  const [category_key, setCategoryKey] = useState('');

  const columnDefs = [
    { field: "server_id", headerName: "Server ID", hide: true },
    { field: "server_name", headerName: "Server Name", rowGroup: true, hide: true },
    { field: "server_ip", headerName: "Server IP", hide: true },
    { field: "process_ip", headerName: "Process IP", hide: true },
    { field: "process_name", headerName: "Process Name", cellStyle: {textAlign: 'left'}, floatingFilter: true, filter: true },
    //{ field: "pid", headerName: "PID", cellStyle: {textAlign: 'left'}, floatingFilter: true, filter: true },
    { field: "status", headerName: "Status", hide: true },
    { field: "action", headerName: "Action", hide: true },
    { field: "command", headerName: "Command", hide: true }
  ];

  /*
  const [columnDefs, setColumnDefs] = useState([
    { field: "server_id", headerName: "Server ID", hide: true },
    { field: "server_name", headerName: "Server Name", rowGroup: true, hide: true },
    { field: "server_ip", headerName: "Server IP", hide: true },
    { field: "process_ip", headerName: "Process IP", hide: true },
    { field: "process_name", headerName: "Process Name", cellStyle: {textAlign: 'left'} },
    { field: "status", headerName: "Status", hide: true },
    { field: "action", headerName: "Action", hide: true },
    { field: "command", headerName: "Command", hide: true }
  ]);
  */
  
  const defaultColDef = useMemo(() => {
    return {
      flex: 1,
      //minWidth: 100,
      //maxWidth: 250,
      floatingFilter: true,
    };
  }, []);
  const autoGroupColumnDef = useMemo(() => {
    return {
      headerName: "Server",
      field: "server",
      filter: "agTextColumnFilter",
      filterValueGetter: (params) => params.data.server_name,
      /*filterValueGetter: (params) => {
        const colId = params.column.getColId();
        if (colId.includes("server_name")) {
          return params.data.server_name;
        } else if (colId.includes("process_name")) {
          return params.data.process_name;
        }
      },*/
      maxWidth: 250,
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
      "active_process": (params) => {
        if(params.data !== undefined) {
          //console.log('acparams',params.data.status);
          return params.data.status === 1;
        }
      },
      "inactive_process": (params) => {
        if(params.data !== undefined) {
          //console.log('iacparams',params.data.status);
          return params.data.status === 0;
        }
      },
      // row style expression
      //"inactive_process": "data.status == 0",
    };
  }, []);


  const [disableStart, setDisableStart] = useState(true);
  const [disableStop, setDisableStop] = useState(true);
  const [disableStartAll, setDisableStartAll] = useState(true);
  const [disableStopAll, setDisableStopAll] = useState(true);
  const [disableSquareoffStart, setDisableSquareoffStart] = useState(true);
  const [disableSquareoffStop, setDisableSquareoffStop] = useState(true);

  let userInfo = localStorage.getItem("user-info");
  userInfo = JSON.parse(userInfo);
  const getAccessRequest = async () => {
    //console.log("reqObj", reqObj);
    await obj
      .postMethod(import.meta.env.VITE_BASE_URL + 'getAccessRequest', {user_id: userInfo.user_id, status: 1})
      .then((response) => {
        //console.log("User ACL", response.data.data); //JSON.parse(response.config.data).data
        response.data.data.forEach(element => {
          switch (element.action) {
            case 'START':
              setDisableStart(false);
              break;

            case 'STOP':
              setDisableStop(false);
              break;
              
            case 'START_ALL':
              setDisableStartAll(false);
              break;
              
            case 'STOP_ALL':
              setDisableStopAll(false);
              break;
               
            case 'SQUAREOFF_START':
              setDisableSquareoffStart(false);
              break;
              
            case 'SQUAREOFF_STOP':
              setDisableSquareoffStop(false);
              break;  
          
            default:
              break;
          }
        });
        
      });
  };

  /*const onGridReady = */ 
  useEffect(() => {
    //console.log('actionValeee',actionVal);
    props.fillAction(actionVal);
    getAccessRequest();

    obj
    .postMethod(import.meta.env.VITE_BASE_URL + "getServerProcess", {
      server_name_key: server_name_key,
      exchange_key: exchange_key,
      rack_key: rack_key,
      process_name_key: process_name_key,
      category_key: category_key
      //limit: paginationModel.pageSize,
      //offset: paginationModel.page * paginationModel.pageSize,
    })
      .then((resp) => { 
        setRowData(resp.data.data.groups);
        setRowDataServer(resp.data.data.groups1);
        console.log('resp',resp.data.data.groups1);
        //setRowDataServer(resp.data.data.groups1);
      });
  }, [server_name_key, exchange_key, rack_key, process_name_key, category_key, actionVal]);
  //console.log(server_name_key, process_name_key, actionVal);
  //setRowData(respData.groups);
  //setRowDataServer(respData.groups1);
  //console.log('respData',respData);
  /*if(rowDataServer['AAKASH-DC-03-FR-01'] !== undefined) {
    console.log('rowDataServer',rowDataServer['AAKASH-DC-03-FR-01'].exchange);
  }*/

  const setActionVal = (actionVal) => {
    setAction(actionVal);
    //console.log('actionVal',actionVal);
  }
  //console.log('rowDataServer',rowDataServer);
  const isRowSelectable = useCallback((para) => {
    return !!para.data && para.data.process_id !== null;
  }, []);

  const handleClick = async (field, user_no) => { //dialogFlag
    const selectedData = [];
    Object.entries(document.getElementsByClassName('process_name_class')).forEach(element => {
      if(element[1].checked) {
        //console.log(element[1])
        //console.log(element[1].id, element[1].checked, element[1].value, element[1].getAttribute('server_name'))
        let server_id = element[1].getAttribute('server_id');
        let server_name = element[1].getAttribute('server_name');
        let server_ip = element[1].getAttribute('server_ip');
        let process_id = element[1].getAttribute('process_id');
        let process_name = element[1].value;
        selectedData.push({"server_id":server_id, "server_name":server_name, "server_ip":server_ip, "process_id":process_id, "process_name":process_name});
      }
    });
    //console.log('pn',document.getElementsByClassName('process_name_class'));
    //const selectedNodes = gridRef.current.api.getSelectedNodes(); //gridRef.getSelectedNodes();
    //console.log('selectedData', selectedData);
    //const selectedData = selectedNodes.map((node) => node.data);

    if(selectedData.length === 0) {
      alert('Please select atleast one process');
      return false;
    }
    //console.log("selected row data", selectedData.length);
    let reqObj = {};
    reqObj.action = field;
    reqObj.url = 'eventAction';
    //reqObj.type = 'INFO';
    reqObj.data = selectedData;
    reqObj.user_no = user_no;
    //makeRequest(modes[field], headerName, urls[field], selectedData);
        //console.log("reqObj", reqObj);

        await obj
          .postMethod(import.meta.env.VITE_BASE_URL + reqObj.url, reqObj)
          .then((response) => {
            //console.log("Process Resp", response); //JSON.parse(response.config.data).data
            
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
            toast(
              //logEntryObj.message,
              <ul>
                {
                  toastMsgArr.map(function(toastMsg, i){
                    if(toastMsg !== undefined && toastMsg !== '' && i > 0) {
                      return <p key={i}><li>{toastMsg}</li></p>  //<b>{i+1}:</b>
                    }
                  })
                }
              </ul>,
              //.replaceAll("&quot;","'"),
              //logData,
              {
                style: {width: '800px', height: '100px', textAlign: 'left', verticalAlign: 'top', overflow: 'auto'},
                position: toast.POSITION.BOTTOM_CENTER,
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

      /*
      const onRowClicked = () => {
        const selectedNodes = gridRef.current.api.getSelectedNodes(); //gridRef.getSelectedNodes();
        //console.log('gridRef', gridRef);
        //const selectedData = selectedNodes.map((node) => node.data);
        setSelectedData(selectedNodes.map((node) => node.data));
        console.log("selected row data", selectedData);
      }*/
      

  /*
  const onRowClicked = useCallback((event) => {
    console.log('onRowSelected event', event);
    if(!event.node.isSelected()) {
        alert('Please check the checkbox');
    }
    if (event.source === 'checkboxSelected')
      window.alert(
        'Node is ' +
          (event.node.isSelected() ? 'selected' : 'deselected') +
          ' by checkbox'
      );
  }, []);
    */
  /*
  const getServerProcess = async () => {
    //setLogLoading(true);
    await obj
      .postMethod(import.meta.env.VITE_BASE_URL + "getLogs", {
        limit: paginationModel.pageSize,
        offset: paginationModel.page * paginationModel.pageSize,
      })
      .then((response) => {
        console.log("response of log data", response.data.data);
        setLogLoading(false);
        if (response.data.data && response.data.data.length > 0) {
          setLogData(response.data.data);
          setTotalRows(response.data.data[0].total_row_count);
        }
      })
      .catch((error) => {
        console.log(error);
        setLogLoading(false);
        toast.error(error, {
          autoClose: 3000,
        });
      });
  };
  */

  /*
  <Button setActionVal={setActionVal} params={{"colDef":{"field":"RISK_REDUCTION","headerName":"RISK REDUCTION"}, "gridRef":{gridRef}}} />&nbsp;
  <Button setActionVal={setActionVal} params={{"colDef":{"field":"LIQUIDATE","headerName":"LIQUIDATE"}, "gridRef":{gridRef}}} />&nbsp;
  <Button setActionVal={setActionVal} params={{"colDef":{"field":"STOP_TRADING","headerName":"STOP TRADING"}, "gridRef":{gridRef}}} />&nbsp;
  */

  const resetFilter = () => {
    //gridRef.current.api.setFilterModel(null);
    setServerNameKey("");
    setExchangeKey("");
    setRackKey("");
    setProcessNameKey("");
    setCategoryKey("");
    document.getElementById('server_name_key').value = '';
    document.getElementById('exchange_key').value = '';
    document.getElementById('rack_key').value = '';
    document.getElementById('process_name_key').value = '';
    document.getElementById('category_key').value = '';
    checkAll(false);
  }

  //if(rowData !== undefined) {
    //console.log('rowData',rowData);

    
  //}

  const checkAll = (flag) => {
    document.getElementById("server_all").checked = flag;
    //console.log(rowData);
    //console.log(Object.entries(rowData));
    Object.entries(rowData).map(([server_name, rows])=>{
      document.getElementById("server_name_"+server_name).checked = flag;
      checkServer(flag, server_name);
    });
    /*
    Object.entries(rowData).forEach((server_name, row) => {
      //groups[row.server_name].push(row);
      document.getElementById("server_name_"+server_name).checked = event.target.checked;
      row.forEach(row1 => {
        document.getElementById("process_name_"+server_name+"_"+row1.process_name).checked = event.target.checked;
      });
    });
    */
  }

  const checkServer = (flag, server_name) => {
    //console.log(event.target.checked);
    //const server_name = event.target.value;
    rowData[server_name].forEach(row1 => {
      //groups[row.server_name].push(row);
      if(document.getElementById("process_name_"+server_name+"_"+row1.process_name) !== null) {
        document.getElementById("process_name_"+server_name+"_"+row1.process_name).checked = flag;
      }
    });
	}

  const filter = () => {
    const server_name_key1 = document.getElementById('server_name_key').value;
    const exchange_key1 = document.getElementById('exchange_key').value;
    const rack_key1 = document.getElementById('rack_key').value;
    const process_name_key1 = document.getElementById('process_name_key').value;
    const category_key1 = document.getElementById('category_key').value;

    setServerNameKey(server_name_key1);
    setExchangeKey(exchange_key1);
    setRackKey(rack_key1);
    setProcessNameKey(process_name_key1);
    setCategoryKey(category_key1);
    checkAll(false);
    //console.log('server_name_key1', server_name_key1);
  }

  return (
    <div>
      <div style={{"textAlign":"left", "marginBottom": "10px", "marginTop": "10px", "marginLeft": "10px"}}>
          <button variant="outlined" onClick={resetFilter}>Reset Filter</button>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          <Button setActionVal={setActionVal} params={{"colDef":{"field":"START","headerName":"START"}}} handleClick={handleClick} disable={disableStart} />
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          <Button setActionVal={setActionVal} params={{"colDef":{"field":"START_ALL","headerName":"START_ALL"}}} handleClick={handleClick} disable={disableStartAll} />
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          <Button setActionVal={setActionVal} params={{"colDef":{"field":"STOP","headerName":"STOP"}}} handleClick={handleClick} disable={disableStop} />
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          <Button setActionVal={setActionVal} params={{"colDef":{"field":"STOP_ALL","headerName":"STOP_ALL"}}} handleClick={handleClick} disable={disableStopAll} />
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          <Button setActionVal={setActionVal} params={{"colDef":{"field":"SQUAREOFF_START","headerName":"SQUAREOFF_START"}}} handleClick={handleClick} disable={disableSquareoffStart} />
          <Button setActionVal={setActionVal} params={{"colDef":{"field":"SQUAREOFF_STOP","headerName":"SQUAREOFF_STOP"}}} handleClick={handleClick} disable={disableSquareoffStop} />
      </div>

      <div style={{"width":"100%", "height":"650px", "overflow": "auto"}}>
        <table style={{"borderColor":"#C4C5C6"}} border={1} cellPadding={0} cellSpacing={1} width={"100%"}>
          <tbody>
            <tr style={{"backgroundColor":"#919293"}}>
              <td width={"15%"} style={{"fontWeight":"bold", "position":"sticky"}}><input type="checkbox" name="server_all" id="server_all" value="server_all" onClick={()=>{checkAll(document.getElementById("server_all").checked)}} /><input type="textbox" size={20} name="server_name_key" id="server_name_key" onKeyUp={()=>{filter()}} placeholder="Server" /></td>
              
              <td style={{"fontWeight":"bold", "position":"sticky"}}><input type="textbox" size={3} name="exchange_key" id="exchange_key" onKeyUp={()=>{filter()}} placeholder="Exchange" /></td>
              
              <td style={{"fontWeight":"bold", "position":"sticky"}}><input type="textbox" size={10} name="rack_key" id="rack_key" onKeyUp={()=>{filter()}} placeholder="Rack" /></td>

              
              <td colSpan={14} style={{"fontWeight":"bold", "position":"sticky"}}><input type="textbox" size={20} name="process_name_key" id="process_name_key" onKeyUp={()=>{filter()}} placeholder="Process" />&nbsp;&nbsp;<input type="textbox" size={20} name="category_key" id="category_key" onKeyUp={()=>{filter()}} placeholder="Filter Category wise" /></td>
            </tr>
            {Object.entries(rowData).map(([server_name, rows]) => (
              <tr key={server_name} style={{"backgroundColor": rows[0].rowColor}}>
                <td width={"15%"} style={{"fontSize":"12px", "backgroundColor": (rowDataServer[server_name] !== undefined) ? rowDataServer[server_name].serverColor : ''}}><input type="checkbox" name="server_names[]" className="server_name_class" id={"server_name_"+server_name} value={server_name} onClick={()=>{checkServer(document.getElementById("server_name_"+server_name).checked, server_name)}} />{server_name} ({rows.length})</td>

                <td style={{"fontSize":"12px"}}>{(rowDataServer[server_name] !== undefined) ? rowDataServer[server_name].exchange : ''}</td>
                <td style={{"fontSize":"12px"}}>{(rowDataServer[server_name] !== undefined) ? rowDataServer[server_name].rack : ''}</td>
                

                {rows.map((row, idx) => (<td key={idx} style={{"fontSize":"12px", "backgroundColor": row.processColor}}>
                  <input type="checkbox" name="process_names[]" className="process_name_class" id={"process_name_"+server_name+"_"+row.process_name} value={row.process_name} server_id={row.server_id} server_name={row.server_name} server_ip={row.server_ip} process_id={row.process_id} />
                  {row.process_name}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    
  );

  
 /*
{(row.process_id > 0) ? <input type="checkbox" name="process_names[]" className="process_name_class" id={"process_name_"+server_name+"_"+row.process_name} value={row.process_name} server_id={row.server_id} server_name={row.server_name} server_ip={row.server_ip} process_id={row.process_id} /> : ''}




  return (
    <>
    <div style={{"textAlign":"left", "marginBottom": "10px", "marginTop": "10px", "marginLeft": "10px"}}>
            <Button setActionVal={setActionVal} params={{"colDef":{"field":"START","headerName":"START"}}} handleClick={handleClick} disable={disableStart} />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            <Button setActionVal={setActionVal} params={{"colDef":{"field":"START_ALL","headerName":"START_ALL"}}} handleClick={handleClick} disable={disableStartAll} />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            <Button setActionVal={setActionVal} params={{"colDef":{"field":"STOP","headerName":"STOP"}}} handleClick={handleClick} disable={disableStop} />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            <Button setActionVal={setActionVal} params={{"colDef":{"field":"STOP_ALL","headerName":"STOP_ALL"}}} handleClick={handleClick} disable={disableStopAll} />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            <Button setActionVal={setActionVal} params={{"colDef":{"field":"SQUAREOFF","headerName":"SQUAREOFF"}}} handleClick={handleClick} disable={disableSquareoff} />
        </div>
    <div style={containerStyle}>
      <button onClick={resetFilter}>Reset Filter</button>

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
          groupDefaultExpanded={0}
          rowClassRules={rowClassRules}
          isRowSelectable={isRowSelectable}
          //onGridReady={onGridReady}
          //onRowClicked={onRowClicked}
          //selectionChanged={onRowClicked}
        />
      </div>
      
    </div>
    </>
  );*/
  
};

export default ServerProcess;