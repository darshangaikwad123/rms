const { exec } = require('child_process');

const globals = require('../../bin/globals');
const config = require("../../bin/config");
const { mySqlQueryHandler } = require('../../utils/mysql');
const envDat = require(`../../environments/${config.ENV}.env`)
const scriptPath = envDat('kill_script');
const set_logs = require("./set_logs");
/*
 0 = inactive
 1 = active
 2 = stop trading 
 3 = risk reduction
 F = false - no action
 T = true - take action

   0 1 2 3 --> requested mode (cannot ask for mode = 1 currently)
 0 F F F F
 1 T F T T
 2 T F F F
 3 T F T F
 ^-- current platform status
*/

/**
 * 
 * @param {Object} resolve_strategy_params 
 * @param {String} resolve_strategy_params.strategy_name
 * @param {Number} resolve_strategy_params.mode
 * @returns {Promise< {final_resp_data: Array;} >} 
 */
async function resolve_strategy_action(resolve_strategy_params, db_log_data = 'NA') {
  return new Promise(async (resolve, reject) => {
    const final_killPromise = [];
    const platform_map = await globals.ret_values.get_rms_limits_list();
    const platforms = platform_map.filter(obj => {
      if (resolve_strategy_params.strategy_name == obj.strategy_name) {
        return obj;
      }
    });
    const final_resp_data = [];
    if (platforms.length > 0) {
      const query = `SELECT id, platform_status FROM hierarchy_app_limits_map WHERE strategy_name = '${resolve_strategy_params.strategy_name}';`;
      const tmp_status = await mySqlQueryHandler('hf_rms', query);
      // console.log("kill process status get  --> ", JSON.stringify(tmp_status.result));
      // console.log("kill process platform --> ", JSON.stringify(platforms));
      // console.log('platform count ----> ', platforms.length);
      platforms.forEach((platform) => {
        const db_status = (tmp_status.result).find(obj => obj.id == platform.id);
        // console.log(`status incoming --> DB: ${db_status.platform_status}, mode: ${resolve_strategy_params.mode}`);
        const current_mode = db_status.platform_status;
        const requested_mode = resolve_strategy_params.mode;
        if (!config.resolve_strategy_action_on_mode[current_mode][requested_mode]) {
          // if (resolve_strategy_params.mode == 5) { // for local test
          // console.log(`[XX] platorm status same as requested status:: request_params${JSON.stringify(resolve_strategy_params)}, DB_status: ${JSON.stringify(db_status)}, platform_details: ${JSON.stringify(platform)}`);
          const resp_obj = {
            status: "not cancelled",
            value: {
              status: 500,
              msg: "platform same status as requested status",
              data: {
                "platform_ip": platform.app_ip,
                "platform_port": platform.app_port,
                "engine_id": platform.engine_id,
              }
            }
          }
          final_resp_data.push(resp_obj);
        } else {
          if (db_log_data != 'NA') {
            logAutoEvalMessage(db_log_data.strategyName, db_log_data.limitName, db_log_data.limitValue, db_log_data.limitThreshold, db_log_data.state, db_log_data.mode);
          }
          const kill_resp = resolve_engine_action(platform, requested_mode); // TODO for LIVE 
          // const kill_resp = {
          //   status: "not cancelled local ",
          //   value: {
          //     status: 200,
          //     msg: "returning 200 commented in local status",
          //     data: {
          //       "platform_ip": platform.app_ip,
          //       "platform_port": platform.app_port,
          //       "engine_id": platform.engine_id,
          //     }
          //   }
          // } // TODO for local
          // console.log("resp ---> ", kill_resp);
          final_killPromise.push(kill_resp);
        }
      });
      if (final_resp_data.length == platforms.length) {
        resolve(final_resp_data);
      }
      Promise.allSettled(final_killPromise).then((final_resp) => {
        final_resp_data.push(...final_resp);
        if (db_log_data != 'NA') {
          const tmp_status = {
            success: 0,
            failed: 0,
            noChange: 0,
          }
          const success_list = final_resp_data.filter(obj => obj.value.status == 200);
          const failed_list = final_resp_data.filter(obj => obj.value.status == 400);
          const noChange_list = final_resp_data.filter(obj => obj.value.status == 500);

          if (noChange_list.length != platforms.length) {
            let final_resp_log = `success:${success_list.length}, failed: ${failed_list.length + noChange_list.length}`;
            logAutoEvalMessage(db_log_data.strategyName, db_log_data.limitName, db_log_data.limitValue, db_log_data.limitThreshold, db_log_data.state, db_log_data.platformStatus, final_resp_log);
          }
        }
        resolve(final_resp_data);
      }).catch((err) => {
        console.log("ERROR --> ", err);
        const resp_obj = {
          status: "error",
          value: {
            status: 400,
            msg: "failed to pass kill",
            data: { success: 0, failed: platforms.length }
          }
        }
        final_resp_data.push(resp_obj);

        const tmp_status = {
          success: 0,
          failed: 0,
          noChange: 0,
        }
        const success_list = final_resp_data.filter(obj => obj.value.status == 200);
        const failed_list = final_resp_data.filter(obj => obj.value.status == 400);
        const noChange_list = final_resp_data.filter(obj => obj.value.status == 500);

        if (noChange_list.length != platforms.length) {
          let final_resp_log = `success:${success_list.length}, failed: ${failed_list.length + noChange_list.length}`;
          logAutoEvalMessage(db_log_data.strategyName, db_log_data.limitName, db_log_data.limitValue, db_log_data.limitThreshold, db_log_data.state, db_log_data.platformStatus, final_resp_log);
        }
        resolve(final_resp_data);
      });

    } else {
      console.log(`[XX] no engines found to cancel for strategy name: ${resolve_strategy_params.strategy_name}, data: ${JSON.stringify(resolve_strategy_params)}`);
      const resp_obj = {
        status: "error",
        value: {
          status: 400,
          msg: "failed no engines matched to strategy",
          data: { success: 0, failed: platforms.length }
        }
      }
      final_resp_data.push(resp_obj);

      const tmp_status = {
        success: 0,
        failed: 0,
        noChange: 0,
      }
      const success_list = final_resp_data.filter(obj => obj.value.status == 200);
      const failed_list = final_resp_data.filter(obj => obj.value.status == 400);
      const noChange_list = final_resp_data.filter(obj => obj.value.status == 500);

      if (noChange_list.length != platforms.length) {
        let final_resp_log = `success:${success_list.length}, failed: ${failed_list.length + noChange_list.length}`;
        logAutoEvalMessage(db_log_data.strategyName, db_log_data.limitName, db_log_data.limitValue, db_log_data.limitThreshold, db_log_data.state, db_log_data.platformStatus, final_resp_log, db_log_data.breach_message);
      }
      resolve(final_resp_data);
    }
  });
}

/**
 * 
 * @param {Object} platform_params 
 * @param {String} platform_params.app_ip server ip where engine is running
 * @param {Number} platform_params.engine_id app engine id 
 * @param {Number} platform_params.port on port platform engine is runnning
 * @param {Number} mode enum(0,2,3,4,5)
 * @returns {<Promise {status: Number, msg: String, data: Object ip, port, engine_id }>} for logging and reference 
 */
async function resolve_engine_action(platform_params, mode) {
  return new Promise(async (resolve, reject) => {
    const path = scriptPath;
    let command = `bash +x ${path} ${platform_params.app_ip} ${platform_params.engine_id} ${mode}`;
    console.log(`sending command 1---> ${command}`);
    if (command == "") {
      console.log("[XXXXX] command not found ");
      resolve({
        status: 400,
        msg: "no action taken as command not found",
        data: {
          platform_ip: platform_params.app_ip,
          platform_port: platform_params.app_port,
          engine_id: platform_params.engine_id
        }
      })
    }
    exec(command, (error, stdout, stderr) => {
      console.log(" here insie exec", error, stdout, stderr);
      if (error) {
        console.error(`Error executing the script: ${error.message}`);
        resolve({ status: 400, msg: "kill failed", data: 0 })
      }
      if (stdout) {
        console.log('Script output:');
        console.log(stdout);
        console.log('Script output:');

        if (stdout == mode) {
          console.log("stdout --> ", stdout, mode);
          resolve({
            status: 200,
            msg: "success",
            data: {
              platform_ip: platform_params.app_ip,
              platform_port: platform_params.app_port,
              engine_id: platform_params.engine_id
            }
          })
        } else {
          console.log("stdout --> ", stdout);
          resolve({
            status: 400,
            msg: "failed",
            data: {
              platform_ip: platform_params.app_ip,
              platform_port: platform_params.app_port,
              engine_id: platform_params.engine_id
            }
          })
        }
      }
      if (stderr) {
        console.error('Script error:');
        console.error(stderr);
        console.error('Script error:');
        // if (stderr.includes('Warning:') || stderr.length == 0) {
        //   console.error('not exit codes --', stderr);
        // } else {
        //   resolve({
        //     status: 400,
        //     msg: "failed",
        //     data: {
        //       platform_ip: platform_params.app_ip,
        //       platform_port: platform_params.app_port,
        //       engine_id: platform_params.engine_id
        //     }
        //   })
        // }
      }
    });
  });
}

async function logAutoEvalMessage(strategyName, limitName, limitValue, limitThreshold, type, state, db_log_data = '', breach_message = 'NA') {
  let temp = "";
  if (type === "normal") {
    temp = `${globals.user_obj.username} : ${globals.user_obj.user_type}: ${strategyName} :${limitName} : Used : ${limitValue} : Limit : ${limitThreshold} ${db_log_data}`;
  } else {
    temp = `CRITICAL: ${globals.user_obj.username} : ${globals.user_obj.user_type}: ${strategyName} :${limitName} : Used : ${limitValue} : Limit : ${limitThreshold} : Limit breached : ${config.platform_status_header[type]}}. ${db_log_data}. ${breach_message != 'NA' ? breach_message : ''}`;
  }
  // console.log("log message=-----------------------> ", type, temp);
  let data = {
    message_type: "AutoEval_BE",
    log_level: globals.user_obj.log_level,
    time: new Date().date_time_format(),
    log_message: temp,
    action_source: "Auto_BE",
  };
  await set_logs(data, `${config.HOST}`);
}

module.exports = resolve_strategy_action;
