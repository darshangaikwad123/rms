const globals = require("./globals");

async function get_limits() {
  const data = [
    {
      "id": 1,
      "client_code": "BAF1",
      "branch": "SQPL",
      "ctcl": 45908,
      "hierarchy": "90234#~BAF1#~SQPL#~S1#~45908",
      "strategy_name": "S1-SI",
      "platform_status": 0,
      "engine_id": 3000,
      "app_ip": "192.168.101.236",
      "app_port": 9091,
      "thrift_port": 13000,
      "margin_limit": 100000,
      "mtm_limit": 100000,
      "position_limit": 400,
      "costing_limit": 1000,
      "exposure_limit": 1000,
      "kill_app_thrift_cmd": "0",
      "stop_trading_thrift_cmd": "0",
      "squareoff_thrift_cmd": "0",
      "running_thrift_cmd": "0",
      "password": "C3%hfNrR",
      "user": "ansible",
      "rms_db_name": "rms_system",
      "rms_db_ip": "192.168.101.131",
      "rms_db_port": 3306,
      "rms_db_user": "root",
      "rms_db_password": "fatut77"
    },
    {
      "id": 2,
      "client_code": "BAF1",
      "branch": "SQPL",
      "ctcl": 45696,
      "hierarchy": "90234#~BAF1#~SQPL#~S1#~45696",
      "strategy_name": "S1-SS",
      "platform_status": 3,
      "engine_id": 7000,
      "app_ip": "192.168.101.168",
      "app_port": 9091,
      "thrift_port": 17000,
      "margin_limit": 100000,
      "mtm_limit": 100000,
      "position_limit": 400,
      "costing_limit": 1,
      "exposure_limit": 1000,
      "kill_app_thrift_cmd": "0",
      "stop_trading_thrift_cmd": "0",
      "squareoff_thrift_cmd": "0",
      "running_thrift_cmd": "0",
      "password": "C3%hfNrR",
      "user": "ansible",
      "rms_db_name": "rms_system",
      "rms_db_ip": "192.168.101.131",
      "rms_db_port": 3306,
      "rms_db_user": "root",
      "rms_db_password": "fatut77"
    }
  ];
  globals.ret_values.set_rms_limits_list(data);
  const a = await globals.ret_values.get_rms_limits_list()
  console.log('input1 a ------------------> ', JSON.stringify(a));
  return globals.ret_values.get_rms_limits_list();
}

module.exports = get_limits;
