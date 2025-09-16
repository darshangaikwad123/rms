const globals = require("./globals");

async function data_check() {
  // console.log("read data --> ", globals.ret_values);
  const data = await globals.ret_values.get_rms_limits_list();
  console.log("read data get ------------------------> ", JSON.stringify(data));
}

module.exports = data_check;
