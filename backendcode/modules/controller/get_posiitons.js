// shell command to run --> ./create_position_file_fno.sh 45908,47072
const { exec } = require('child_process');

const config = require("../../bin/config");
const globals = require("../../bin/globals");
const envDat = require(`../../environments/${config.ENV}.env`);
const positions_script = envDat('positions_script');

async function get_positions(strategy_names) {
  return new Promise(async (resolve, reject) => {
    const final_position_Promise = [];
    const final_resp_data = [];
    let final_ctcl_fno_string = "";
    let final_ctcl_cm_string = "";
    const all_data = await globals.ret_values.get_rms_limits_list();
    // console.log("--> ", JSON.stringify(all_data));
    for (let i = 0; i < all_data.length; i++) {
      const data = all_data[i];
      console.log("strategy_names --> ", strategy_names);
      console.log("data.strategy_name --> ", data.strategy_name);
      console.log("-----> ", strategy_names.includes(data.strategy_name));
      console.log("CM --> ", data.exchange == config.exchange_segment.CM);
      console.log("FNO -> ", data.exchange == config.exchange_segment.FNO);


      if (strategy_names.includes(data.strategy_name) && data.exchange == config.exchange_segment.CM) {
        if (final_ctcl_cm_string.length > 0) {
          final_ctcl_cm_string = final_ctcl_cm_string + `,${data.ctcl}`;
        } else {
          final_ctcl_cm_string = final_ctcl_cm_string + `${data.ctcl}`;
        }
      }

      if (strategy_names.includes(data.strategy_name) && data.exchange == config.exchange_segment.FNO) {
        if (final_ctcl_fno_string.length > 0) {
          final_ctcl_fno_string = final_ctcl_fno_string + `,${data.ctcl}`;
        } else {
          final_ctcl_fno_string = final_ctcl_fno_string + `${data.ctcl}`;
        }
        console.log("check --> ", final_ctcl_fno_string);
      }
    }
    console.log("string CM ", final_ctcl_cm_string);
    console.log("string FNO ", final_ctcl_fno_string);

    if (final_ctcl_cm_string.length > 0) {
      const positionPathcm = generatePositions(final_ctcl_cm_string, config.exchange_segment.CM);
      console.log(`position file CM resp ${JSON.stringify(positionPathcm)}`);
      final_position_Promise.push(positionPathcm);
    }
    if (final_ctcl_fno_string.length > 0) {
      const positionPathfno = generatePositions(final_ctcl_fno_string, config.exchange_segment.FNO);
      console.log(`position file FNO resp ${JSON.stringify(positionPathfno)}`);
      final_position_Promise.push(positionPathfno);
    }
    // final_position_Promise
    Promise.allSettled(final_position_Promise).then((final_resp) => {
      final_resp_data.push(...final_resp);
      resolve(final_resp_data);
    }).catch((err) => {
      console.log("ERROR --> ", err);
      const resp_obj = {
        status: "error",
        value: {
          status: 400,
          msg: "failed to generate position",
          data: { success: 0, failed: platforms.length }
        }
      }
      resolve(final_resp_data);
    });
  });
}

async function generatePositions(final_ctcl_string, exchange_segment) {
  return new Promise(async (resolve, reject) => {
    console.time("generatePositions");
    const command = `${positions_script} ${exchange_segment} ${final_ctcl_string}`;
    console.log("final_ctcl_string ----> ", final_ctcl_string);
    console.log("command ----> ", command);

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error executing the script: ${error.message}`);
        resolve({ status: 400, msg: "position failed", data: 0 })
      }
      if (stdout) {
        console.log('Script output:');
        console.log(stdout);
        console.log('Script output:');
        console.timeEnd("generatePositions");
        resolve({ status: 200, msg: "position failed", data: stdout })
      }
      if (stderr) {
        console.error('Script error:');
        console.error(stderr);
        console.error('Script error:');
        resolve({ status: 400, msg: "position failed", data: 0 })
      }
    });
  });
}

// async function streamPosition(file_path) {

// }


module.exports = get_positions;
