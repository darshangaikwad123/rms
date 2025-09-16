const globals = require("../../bin/globals");

const { mySqlQueryHandler } = require("../../utils/mysql");

const defaults = {
  "client_code": "BAF1",
  "branch": "SQPL",
  "strategy_name": "S1",
  "ctcl": 45908,
  "engine_id": 3000,
  "app_ip": "192.168.101.236",
  "app_port": 9091,
  "thrift_port": 13000,
  "margin_limit_1": 1,
  "magrin_limit_2": 100000,
  "mtm_limit_1": -1,
  "mtm_limit_2": -100000,
  "position_limit_1": 200,
  "position_limit_2": 200,
  "resolve_engine_action_thrift_cmd": "0",
  "stop_trading_thrift_cmd": "0",
  "squareoff_thrift_cmd": "0"
}
// TODO to load hirerarchy to local db on giving list 
async function update_rms_insert() {
  // const q1 = `SELECT nodeName FROM rms_data where internal_node_structure='final';`;
  // const resp = await mySqlQueryHandler('rms_used', q1);
  const x = [
    '90234#~BAF1#~SQPL#~S1#~45908',
    '90234#~BAF1#~SQPL#~S1#~45696',
    '90234#~BST1#~SQPL#~S1#~45646',
    '90234#~BST1#~SQPL#~S1#~45644',
    '90234#~BST1#~SQPL#~S2#~46009',
    '90234#~BST1#~SQPL#~S2#~45645',
    '90234#~PRO#~SQPL#~S7#~15264',
    '90234#~BAF1#~SQPL#~S6#~47072',
    '90234#~PRO#~SQPL#~S3#~45693',
    '90234#~PRO#~SQPL#~S4#~45692',
    '90234#~PRO#~SQPL#~S3#~45686',
    '90234#~BAF1#~SQPL#~S2#~44950',
    '90234#~BAF1#~SQPL#~S2#~45188',
    '90234#~BAF1#~SQPL#~S2#~45179',
    '90234#~BAF1#~SQPL#~S2#~45694'
  ];

  for (let i = 0; i < x.length; i++) {
    const element = x[i];
    const tmp = element.split('#~');
    console.log("tmp == ", tmp);
    const q2 = `INSERT INTO hierarchy_app_limits_map (client_code, branch, strategy_name, ctcl, engine_id, app_ip, app_port, thrift_port, margin_limit_1, margin_limit_2, mtm_limit_1, mtm_limit_2, position_limit_1, position_limit_2) 
    values ('${tmp[1]}', '${tmp[2]}', '${tmp[3]}', ${tmp[4]}, ${defaults.engine_id}, '${defaults.app_ip}', ${defaults.app_port}, ${defaults.thrift_port}, ${defaults.margin_limit_1}, ${defaults.magrin_limit_2}, ${defaults.mtm_limit_1}, ${defaults.mtm_limit_2}, ${defaults.position_limit_1}, ${defaults.position_limit_2});`
    console.log(q2);
    await mySqlQueryHandler('hf_rms', q2);
  }
}

module.exports = update_rms_insert;


// const default = {
//   "table": "hierarchy_app_limits_map",
//   "rows":
//   [
//     {
//       "id": 1,
//       "client_code": "BAF1",
//       "branch": "SQPL",
//       "strategy_name": "S1",
//       "ctcl": 45908,
//       "engine_id": 3000,
//       "app_ip": "192.168.101.236",
//       "app_port": 9091,
//       "thrift_port": 13000,
//       "margin_limit_1": 0,
//       "magring_limit_2": 0,
//       "mtm_limit_1": 0,
//       "mtm_limit_2": 0,
//       "position_limit_1": 0,
//       "position_limit_2": 0,
//       "resolve_engine_action_thrift_cmd": "0",
//       "stop_trading_thrift_cmd": "0",
//       "squareoff_thrift_cmd": "0"
// 		}
//   ]
// }

// '90234#~BAF1#~SQPL#~S1#~45908',
// '90234#~BAF1#~SQPL#~S1#~45696',
// '90234#~BST1#~SQPL#~S1#~45646',
// '90234#~BST1#~SQPL#~S1#~45644',
// '90234#~BST1#~SQPL#~S2#~46009',
// '90234#~BST1#~SQPL#~S2#~45645',
// '90234#~PRO#~SQPL#~S7#~15264',
// '90234#~BAF1#~SQPL#~S6#~47072',
// '90234#~PRO#~SQPL#~S3#~45693',
// '90234#~PRO#~SQPL#~S4#~45692',
// '90234#~PRO#~SQPL#~S3#~45686',
// '90234#~BAF1#~SQPL#~S2#~44950',
// '90234#~BAF1#~SQPL#~S2#~45188',
// '90234#~BAF1#~SQPL#~S2#~45179',
// '90234#~BAF1#~SQPL#~S2#~45694'