const { mySqlQueryHandler } = require("../../utils/mysql");
/**
 * 
 * @param {Object} params
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */
async function get_commands(params) {
  const query = `SELECT c.action, c.server_id, s.name AS server_name, s.ip AS server_ip, s.user AS server_user, s.ssh_key, GROUP_CONCAT(c.app_name ORDER BY c.id) AS app_name, GROUP_CONCAT(c.command ORDER BY c.id) AS command FROM commands c JOIN servers s ON c.server_id = s.id WHERE 1 GROUP BY c.action, c.server_id ORDER BY c.action, c.server_id`; //`SELECT server_id, app_name, action, command FROM commands ORDER BY app_name ASC, action ASC`;
  console.log(query);
  const resp = await mySqlQueryHandler('hf_rms', query);
  // console.log(`get_logs resp ---> ${JSON.stringify(resp)}`);
  // console.log(`get_logs resp result ---> ${JSON.stringify(resp.result)}`);

    var last_app_name = '';
    let commands = [], server_commands = []; 

    //console.log('commanddata',resp.result);
    let i = 0;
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
        /*
        //{elem.app_name: {elem.action: elem.command}}
        if(last_app_name != elem.app_name) {
            command = [];
        }
        command.push({'action': elem.action, "command": elem.command});
        //commands.push(command);
        commands[elem.app_name] = command;
        //server_commands.push(commands);
        last_app_name = elem.app_name;
        */
    });

    let servers = {}, server1 = [], last_action = '';
    commands.forEach(commands_data => {
        let server = {};
        server.server_id = commands_data.server_id;
        server.server_ip = commands_data.server_ip;
        server.server_name = commands_data.server_name;
        server.server_user = commands_data.server_user;
        server.server_password = commands_data.server_password;
        server.server_key_path = commands_data.server_key_path;
        server.command = commands_data.command;
        if(last_action != commands_data.action) {
            server1 = [];
        }
        server1.push(server);
        //servers[commands_data.server_id] = server1;
        servers[commands_data.action] = server1;
        last_action = commands_data.action;
    });
    return { status: 200, msg: "succcess fetch", data: servers };
  /*
  if (resp.result.length > 0) {
    return { status: 200, msg: "succcess fetch", data: resp.result };
  } else {
    return { status: 200, msg: "succcess fetch", data: [] };
  }
    */
}

module.exports = get_commands;