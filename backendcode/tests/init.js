const ret_values = require("./retValues");
const globals = require("./globals");

const read_and_set_db_data = require("./setDbData");
const readData = require('./readData');


async function init() {
  globals.ret_values = new ret_values();
  console.log("class initilied");
  const data = await read_and_set_db_data();
  console.log('data ----------------> ', JSON.stringify(data));
  readData()
}

init();