const { mySqlQueryHandler } = require("../../utils/mysql");
/**
 * 
 * @param {Object} log_params
 * @param {Number} log_params.limit
 * @param {Number} log_params.offset
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */
async function get_server_process(log_params) {

  //console.log('log_params',log_params);
  let cond = " WHERE c.action = 'START'";
  //console.log('cond1',cond);
  cond += (log_params.server_name_key != '') ? " AND s.name LIKE '%"+log_params.server_name_key+"%'" : "";
  cond += (log_params.exchange_key != '') ? " AND s.exchange LIKE '%"+log_params.exchange_key+"%'" : "";
  cond += (log_params.rack_key != '') ? " AND s.rack LIKE '%"+log_params.rack_key+"%'" : "";
  cond += (log_params.process_name_key != '') ? " AND c.app_name LIKE '%"+log_params.process_name_key+"%'" : "";
  cond += (log_params.category_key != '') ? " AND c.category LIKE '%"+log_params.category_key+"%'" : "";
  //console.log('cond',cond);
  const query = `SELECT s.id AS server_id, s.name AS server_name, s.exchange, s.rack, s.ip AS server_ip, p.id AS process_id, p.process_id AS pid, c.app_name AS process_name, p.status, c.action, c.command, c.category FROM servers s JOIN commands c ON s.id = c.server_id LEFT JOIN processes p ON c.id = p.command_id ${cond} ORDER BY s.name, c.app_name`; //LIMIT ${log_params.limit} OFFSET ${log_params.offset};  p.status DESC
  //console.log(query);
  const resp = await mySqlQueryHandler('hf_rms', query);
  // console.log(`get_logs resp ---> ${JSON.stringify(resp)}`);
  // console.log(`get_logs resp result ---> ${JSON.stringify(resp.result)}`);

  const groups = {}; const groups1 = {}; //const groups2 = {};
  let last_server_name = '', server_count = 1;
  resp.result.forEach(row => {
    if (!groups[row.server_name]) {
      groups[row.server_name] = [];
    }
    if (!groups1[row.server_name]) {
      groups1[row.server_name] = [];
    }

    let processColor = '', rowColor = '#F6F9FA';
    switch (row.status) {
      case 0:
        processColor = '#FFA8A3';
        break;

      case 1:
        processColor = '#B0D9B1';
        break;  
    
      default:
        break;
    }
    //console.log(last_server_name+" !== "+row.server_name);
    
    row.processColor = processColor;
    row.server_count = server_count;

    if(server_count%2 === 0) {
      rowColor = '#F0EDED';
    }
    row.rowColor = rowColor;
    groups[row.server_name].push(row);
    groups1[row.server_name] = {"category": row.category, "exchange": row.exchange, "rack": row.rack};
    if(last_server_name !== row.server_name) {
      server_count++;
    }
    last_server_name = row.server_name;
  });
  
  let lastProcessColor = '';
  //console.log('groups',groups);
  for (const [server_name, elementArr] of Object.entries(groups)) {
    for (let i = 0; i < elementArr.length; i++) {
      const element = elementArr[i];
      groups1[server_name].serverColor = '#B0D9B1';
      if((lastProcessColor !== '' && lastProcessColor !== element.processColor) || (element.processColor === '') || (element.processColor === '#FFA8A3')) {
        groups1[server_name].serverColor = '#FFA8A3';
        lastProcessColor = '';
        break;
      }
      lastProcessColor = element.processColor;
    }
  }
  //console.log('groups1',groups1);

  let response = {};
  response.groups = groups;
  response.groups1 = groups1;
  //response.groups2 = groups2;
  return { status: 200, msg: "success fetch", data: response }; //resp.result
  /*
  if (resp.result.length > 0) {
    return { status: 200, msg: "succcess fetch", data: resp.result };
  } else {
    return { status: 200, msg: "succcess fetch", data: [] };
  }
    */
}

module.exports = get_server_process;