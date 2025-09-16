const { forEach } = require("async");
const { mySqlQueryHandler } = require("../../utils/mysql");
const set_logs = require("./set_logs");
const config = require("../../bin/config");

/**
 * 
 * @param {Object} params
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */
async function process_entry(params) {
    //console.log('flush',params.flush);

    let logEntryObj = {};
    logEntryObj.type = "INFO";
    logEntryObj.action_source = "CRON";
    logEntryObj.user_id = 1;
    if(params.flush) {
      let sql = `TRUNCATE TABLE processes`;
      await mySqlQueryHandler('hf_rms', sql);
      logEntryObj.action = "PROCESS_FLUSH";
      logEntryObj.message = "Process Flush successfull";
      logEntryObj.response = `${JSON.stringify({ status: 200, msg: "Flush successfull." })}`;
      await set_logs(logEntryObj, `${config.HOST}`);
      return { status: 200, msg: "Flush successfull." };
    } else {
      /*
      let params = {data: [
          {
              "server_ip": "192.168.4.1",
              "process_name": "start.squareofftool",
              "status": 1
          },
          {
              "server_ip": "192.168.4.2",
              "process_name": "start.bse.squareofftool",
              "status": 1
          },
          {
              "server_ip": "192.168.4.3",
              "process_name": "start.tool.filter.response",
              "status": 1
          }
      ]};
      */
      //console.log(params.data);
      params.data.forEach(async paramData => {
          //const sql = `SELECT * FROM commands WHERE server_ip = '${paramData.server_ip}' AND app_name = '${paramData.process_name}'`;
          let query;
          switch (paramData.action) {
            case 'START':
              const query1 = `INSERT IGNORE INTO processes (server_id, command_id, process_id, process_name, status) SELECT server_id, id, '${paramData.processid}', app_name, '${paramData.status}' FROM commands WHERE server_ip = '${paramData.server_ip}' AND app_name = '${paramData.process_name}' AND action = '${paramData.action}'`;
              //console.log(query1);
              const res1 = await mySqlQueryHandler('hf_rms', query1);
              if(res1.result !== undefined && res1.result.insertId === 0) {
                query = `UPDATE commands c JOIN processes p ON c.id = p.command_id SET p.status = 1, process_id = '${paramData.processid}' WHERE c.server_ip = '${paramData.server_ip}' AND c.app_name = '${paramData.process_name}'`;
              }
              break;

            case 'STOP':
              query = `UPDATE commands c JOIN processes p ON c.id = p.command_id SET p.status = 0, process_id = '${paramData.processid}' WHERE c.server_ip = '${paramData.server_ip}' AND c.app_name = '${paramData.process_name}'`;
              break;
          
            default:
              break;
          }
          //console.log(query);
          await mySqlQueryHandler('hf_rms', query);
          //const query = `INSERT IGNORE INTO processes (server_id, command_id, process_name, status) SELECT server_id, id, app_name, '${paramData.status}' FROM commands WHERE server_ip = '${paramData.server_ip}' AND app_name = '${paramData.process_name}' AND action = '${paramData.action}'`;
          //const res = await mySqlQueryHandler('hf_rms', query);        
          //console.log(res);
      });
      let params_string = JSON.stringify(params);
      logEntryObj.action = "PROCESS_ENTRY";
      logEntryObj.message = "Process  Entry successfull for "+params_string;
      logEntryObj.response = `${JSON.stringify({ status: 200, msg: "Process  Entry successfull for "+params_string})}`;
      await set_logs(logEntryObj, `${config.HOST}`);
      return { status: 200, msg: "Process  Entry successfull for "+params_string };
    }
    
    // console.log(`get_logs resp ---> ${JSON.stringify(resp)}`);
  // console.log(`get_logs resp result ---> ${JSON.stringify(resp.result)}`);

   //, data: resp.result
  /*
  if (resp.result.length > 0) {
    return { status: 200, msg: "succcess fetch", data: resp.result };
  } else {
    return { status: 200, msg: "succcess fetch", data: [] };
  }
  */
}

module.exports = process_entry;