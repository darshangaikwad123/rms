const { mySqlQueryHandler } = require("../../utils/mysql");
/**
 * 
 * @param {Object} params
 * @param {Number} params.user_id
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */
async function get_acl(params) {
  //const query = `SELECT s.id AS server_id, s.name AS server_name, s.ip AS server_ip, p.id AS process_id, p.process_name, p.status FROM servers s JOIN processes p ON s.id = p.server_id WHERE 1 ORDER BY s.name ASC, p.process_name ASC`; //LIMIT ${params.limit} OFFSET ${params.offset};
  
  //const query = `SELECT a.parent_id AS parent_access_id, a1.name AS parent_name, a1.url AS parent_url, aa1.action AS parent_action, a.id AS access_id, a.name, a.url, aa.id AS access_action_id, aa.action, IF(a.id = ua.access_id, 1, 0) AS user_access_flag, IF(aa.id = uaa.access_action_id, 1, 0) AS user_access_action_flag, ua.user_id FROM access_master a LEFT JOIN access_master a1 ON a.parent_id = a1.id LEFT JOIN access_action_master aa1 ON a1.id = aa1.access_id JOIN access_action_master aa ON a.id = aa.access_id LEFT JOIN user_access ua ON ua.access_id = a.id LEFT JOIN user_access_action uaa ON uaa.user_access_id = ua.id WHERE 1 ORDER BY a.sequence ASC, aa.sequence ASC`;
  
  let cond = ' WHERE 1';
  if(params.user_id) {
    cond += ' ua.user_id = '+params.user_id;
  }

  //const query = `SELECT a.parent_id AS parent_access_id, a1.name AS parent_name, a1.url AS parent_url, aa1.action AS parent_action, a.id AS access_id, a.name, a.url, GROUP_CONCAT(aa.id ORDER BY aa.sequence ASC) AS access_action_id, GROUP_CONCAT(aa.action ORDER BY aa.sequence ASC) AS action, IF(a.id = ua.access_id, 1, 0) AS user_access_flag, GROUP_CONCAT(IF(aa.id = uaa.access_action_id, 1, 0) ORDER BY aa.sequence) AS user_access_action_flag, ua.user_id FROM access_master a LEFT JOIN access_master a1 ON a.parent_id = a1.id LEFT JOIN access_action_master aa1 ON a1.id = aa1.access_id JOIN access_action_master aa ON a.id = aa.access_id LEFT JOIN user_access ua ON ua.access_id = a.id LEFT JOIN user_access_action uaa ON uaa.user_access_id = ua.id ${cond} GROUP BY ua.user_id, a.id ORDER BY a.sequence ASC, aa.sequence ASC`;

  const query = ``;


  const resp = await mySqlQueryHandler('hf_rms', query);
  // console.log(`get_logs resp ---> ${JSON.stringify(resp)}`);
  // console.log(`get_logs resp result ---> ${JSON.stringify(resp.result)}`);

  resp.result.forEach(elem => {
    let command = {};
    command.server_id = elem.server_id;
    command.server_ip = elem.server_ip;
    command.server_name = elem.server_name;
    command.server_user = elem.server_user;
    command.server_password = elem.server_password;
    command.server_key_path = elem.server_key_path;
    command.action = elem.action;
    app_name_arr = elem.app_name.split(",");
    command_arr = elem.command.split(",");
    
    let app_commands = {};
    for(let i=0; i<app_name_arr.length; i++) {
        app_commands[app_name_arr[i]] = command_arr[i];
    }
    command.command = app_commands;
    commands.push(command);
    
  });

  return { status: 200, msg: "succcess fetch", data: resp.result };
  /*
  if (resp.result.length > 0) {
    return { status: 200, msg: "succcess fetch", data: resp.result };
  } else {
    return { status: 200, msg: "succcess fetch", data: [] };
  }
    */
}
module.exports = get_acl;