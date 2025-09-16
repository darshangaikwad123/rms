import React, {useState, useEffect, useMemo} from 'react';
import {Box} from "@mui/material"; //Typography
import { DataGrid } from "@mui/x-data-grid";
import { toast } from "react-toastify";
import { obj } from "../../services/Service";

function Log(props) {
    const [logData, setLogData] = useState([]);
    const [paginationModel, setPaginationModel] = useState({page: 0,pageSize: 40});
    const [totalRows, setTotalRows] = useState(100);
    const [logLoading, setLogLoading] = useState(false);

    const loadLogData = async () => {
        setLogLoading(true);
        await obj
          .postMethod(import.meta.env.VITE_BASE_URL + "getLogs", {
            limit: paginationModel.pageSize,
            offset: paginationModel.page * paginationModel.pageSize,
          })
          .then((response) => {
            //console.log("response of log data", response.data.data);
            setLogLoading(false);
            if (response.data.data && response.data.data.length > 0) {
                response.data.data.forEach(ele => {
                    let messageArr = ele.message.split(/=>(.*)/s);
                    ele.message = (messageArr[1] !== undefined) ? '=>'+messageArr[1] : messageArr[0];
                });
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

      //console.log('logact',props.action)
    useEffect(() => {
        loadLogData();
    }, [paginationModel.page, props.action]);


    /*const [columnDefs, setColumnDefs] = useState([
        { field: "id", headerName: "ID" },
        { field: "username", headerName: "USERNAME", minWidth: 150 },
        { field: "action", headerName: "ACTION", minWidth: 100 },
        { field: "client_ip", headerName: "CLIENT IP", minWidth: 100 },
        { field: "action_source", headerName: "ACTION SOURCE", minWidth: 120 },
        { field: "logtime", headerName: "DATE TIME", minWidth: 200 },
        { field: "message", headerName: "MESSAGE", minWidth: 1000 }
    ]);*/
    const columnDefs = [
      //{ field: "id", headerName: "ID" },
      { field: "username", headerName: "USERNAME", minWidth: 150 },
      { field: "action", headerName: "ACTION", minWidth: 100 },
      { field: "client_ip", headerName: "CLIENT IP", minWidth: 120 },
      { field: "action_source", headerName: "ACTION SOURCE", minWidth: 120 },
      { field: "logtime", headerName: "DATE TIME", minWidth: 200 },
      { field: "message", headerName: "MESSAGE", minWidth: 1000 }
  ];
    const defaultColDef = useMemo(() => {
        return {
          flex: 1,
          minWidth: 250,
        };
      }, []);

      /**/
    return (
        <>
        <Box
        sx={{
          height: "20vh",
          margin: "1rem 1rem",
          display: "flex",
          flexDirection: "row",
        }}
      >
        <DataGrid
          sx={{
            fontSize: "12px",
          }}
          rows={logData}
          columns={columnDefs}
          defaultColDef={defaultColDef}
          pagination
          paginationModel={paginationModel}
          pageSizeOptions={[40]}
          rowCount={totalRows}
          paginationMode="server"
          onPaginationModelChange={setPaginationModel}
          loading={logLoading}
          hideFooterSelectedRowCount={true}
          rowHeight={20}
          columnHeaderHeight={25}
        />
      </Box>
      </>
    );
}
export default Log;