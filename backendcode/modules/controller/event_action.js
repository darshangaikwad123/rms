const { exec } = require('child_process');

const globals = require('../../bin/globals');
const config = require("../../bin/config");
const { mySqlQueryHandler } = require('../../utils/mysql');
const envDat = require(`../../environments/${config.ENV}.env`)
const scriptPath = envDat('kill_script');
const logsPath = envDat('logs_path');
const set_logs = require("./set_logs");
const get_commands = require("./get_commands");
const get_servers = require("./get_servers");
const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
const fs = require("fs");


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
 * @param {Object} reqObj 
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */


//const query = `SELECT id, platform_status FROM hierarchy_app_limits_map WHERE strategy_name = '${resolve_strategy_params.strategy_name}';`;
//const tmp_status = await mySqlQueryHandler('hf_rms', query);

let getFormattedDate = (date, format) => {
    //let currDate = new Date();
    //console.log('date format', date, format);
    //date = dateFormatter(date);
    //console.log('dateFormatter', date);
    //date = new Date(date);        
    //console.log('AfterdateFormatter', date);
    let month = ("0" + (date.getMonth() + 1)).slice(-2);
    let day = ("0" + date.getDate()).slice(-2);
    //console.log('current date', date, month, day);
    switch (format) {
        case 'ddmmyy':
            date = day + month + date.getFullYear().toString().substr(-2);
            break;

        case 'ddmmyyyy':
            date = day + month + date.getFullYear();
            break;

        case 'mmddyyyy':
            date = month + day + date.getFullYear();
            break;    

        case 'yyyymmdd':
            date = date.getFullYear() + month + day;
            break;

        case 'mm-dd-yyyy':
            date = month + "-" + day + "-" + date.getFullYear();
            break;    

        case 'yyyy-mm-dd':
            date = date.getFullYear() + "-" + month + "-"  + day;
            break;     

        case 'dd-mm-yyyy':
            date = day + "-" + month + "-" + date.getFullYear();
            break;  
            
        case 'dd-mm-yyyy H:m:s':
            date = day + "-" + month + "-" + date.getFullYear() + " " + date.getHours() + "-" + date.getMinutes() + "-" + date.getSeconds();
            break;
            
        case 'ddmmyyyyHms':
            date = day + month + date.getFullYear() + date.getHours() + date.getMinutes() + date.getSeconds();
            break;    
    
        default:
            date = date.getFullYear() + "-" + month + "-"  + day;
            break;
    }
    return date;
}

let dateFormatter = (dt) => {
    var options = {
        timeZone: "Asia/Kolkata",
        year: 'numeric', month: 'numeric', day: 'numeric',
        hour: 'numeric', minute: 'numeric', second: 'numeric'
    };

    var formatter = new Intl.DateTimeFormat([], options);
    var dateTime = formatter.format(new Date(dt));
    return dateTime;
}


    function event_action(reqObj) {
        return new Promise(async (resolve, reject) => {
        var servers = await get_servers();
        var commands = await get_commands();
        //console.log('commands',commands);
        let server_ids = [], server_ips = [], server_names = [];
        reqObj.data.forEach(elem => {
            server_ids.push(elem.server_id);
            server_ips.push(elem.server_ip);
            server_names.push(elem.server_name);
        });
        server_ids = server_ids.filter(arrayUnique);
        server_ips = server_ips.filter(arrayUnique);
        server_names = server_names.filter(arrayUnique);
        //console.log('even_action reqObj', reqObj);
        //console.log('commands',commands.data);
        let action_message = ''; //, action_message_return = '';
        let date = new Date();
        let currDate = getFormattedDate(date, 'ddmmyyyy');
        let currDateTime = getFormattedDate(date, 'ddmmyyyyHms');
        let logFilePath = logsPath+'eventAction_'+currDate+'.log';
        fs.appendFile(logFilePath, "\n##"+currDateTime+"\n", err => {
            if (err) {
                console.error(err);
            } else {
                // file written successfully
            }
        });
        switch (reqObj.action) {
            case 'START':    
                //console.log('data',reqObj.data);
                //console.log('commands',commands.data[reqObj.action]);
                reqObj.data.forEach(elem => {
                    //console.log('coomaa',commands.data[reqObj.action]);
                    //commands.data[reqObj.action].forEach(ele => {
                        //if(elem.action === reqObj.action) {
                            
                            let command,
                            server_id = parseInt(elem.server_id),
                            server_name = elem.server_name,
                            server_ip = elem.server_ip,
                            process_id = elem.process_id,
                            process_name = elem.process_name;
                            if(commands.data[reqObj.action] !== undefined) {
                                console.log(commands.data[reqObj.action]);
                                commands.data[reqObj.action].forEach((commElem)=>{
                                    if(commElem.server_id === server_id) {
                                        console.log("comm = "+commElem.server_id+" === "+server_id);
                                        command = commElem.command[process_name];
                                    }
                                });
                            }
                            console.log(reqObj.action, server_id, server_ip, server_name, process_name, process_id, command);


                            if(command != undefined) {
                                ssh.connect(servers.data[server_id].conn)
                                .then(() => {
                                    return ssh.execCommand(command);
                                })
                                .then(async (result) => {
                                    console.log('start result',result);
                                    if(result != undefined) {
                                        if(result.stderr) {
                                            //console.log('STDERR:', result.stderr);
                                            action_message = '=> '+reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'" but given following error: "'+result.stderr+'"\n';
                                            //action_message_return += reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'" but given following error: "'+result.stderr+'"*';
                                            //console.log('action_messageerr',action_message);
                                            //result = { status: 400, msg: result.stderr, action_message: action_message_return };
                                            //resolve(result);
                                            //return action_message;
                                        } else {
                                            //console.log('STDOUT:', result.stdout);
                                            const query = `UPDATE processes SET status = 1 WHERE id = '${process_id}';`;
                                            await mySqlQueryHandler('hf_rms', query);
                                            action_message = '=> '+reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')" for process "'+process_name+'"\n';
                                            //action_message_return += reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')" for process "'+process_name+'"*';
                                            //result = {status: 200, msg: result.stdout, data: ele, action_message: action_message_return};
                                            //resolve(result);
                                        }
                                        fs.appendFile(logFilePath, action_message, err => {
                                            if (err) {
                                                console.error(err);
                                            } else {
                                                // file written successfully
                                            }
                                        });
                                    }
                                    //return action_message_return;
                                })
                                /*.then(() => {
                                    result = {status: 200, msg: action_message_return, data: reqObj.data};
                                    resolve(result);
                                })*/
                                .catch((error) => {
                                    action_message = '=> '+reqObj.action+' Command "'+command+'" did not execute on server "'+server_name+'('+server_ip+')" for process "'+process_name+'" and given following error: "'+error.message+'"\n';
                                    //action_message_return += reqObj.action+' Command "'+command+'" did not execute on server "'+server_name+'('+server_ip+')" for process "'+process_name+'" and given following error: "'+error.message+'"*';
                                    //console.error('Error:', error);
                                    //result = { status: 400, msg: action_message_return };
                                    //resolve(result)
                                    fs.appendFile(logFilePath, action_message, err => {
                                        if (err) {
                                            console.error(err);
                                        } else {
                                            // file written successfully
                                        }
                                    });
                                    //return action_message_return;
                                })
                                /*
                                exec(command, async (error, stdout) => { //stderr
                                    console.log("error", error);
                                    //console.log("stdout", stdout);
                                    //console.log("stderr", stderr);
                                    if (error) {
                                    //console.error(`Error executing the script: ${error.message}`);
                                    result = { status: 400, msg: error.message };
                                    resolve(result)
                                    }
                                    if (stdout) {
                                    console.log('Script output:');
                                    console.log(stdout);
                                    console.log('Script output:');


                                    const query = `UPDATE processes SET status = 0 WHERE id = '${process_id}';`;
                                    await mySqlQueryHandler('hf_rms', query);
                            
                                    result = {status: 200, msg: "success",data: elem};
                                    resolve(result);

                                    
                                    }
                                    
                                    //if (stderr) {
                                    //console.error('Script error:');
                                    //console.error(stderr);
                                    //console.error('Script error:');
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
                                    //}
                                    
                                });
                                */
                            } else {
                                action_message = '=> '+reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'"\n';
                                //action_message_return += reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'"*';
                                fs.appendFile(logFilePath, action_message, err => {
                                    if (err) {
                                        console.error(err);
                                    } else {
                                        // file written successfully
                                    }
                                });
                                //return action_message_return;
                            }
                        /*} else {
                            action_message = '=> '+reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'"\n';
                            //action_message_return += reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'"*';
                            fs.appendFile(logFilePath, action_message, err => {
                                if (err) {
                                    console.error(err);
                                } else {
                                    // file written successfully
                                }
                            });
                            //return action_message_return;
                        }*/
                    //});
                });
                //result = {status: 200, msg: action_message_return, data: reqObj.data};
                //resolve(result);
                break;
                
            case 'STOP':    
                //console.log('data',reqObj.data);
                //console.log('commands',commands.data[reqObj.action]);
                reqObj.data.forEach(elem => {
                    //commands.data[reqObj.action].forEach(ele => {
                        //console.log(elem.action+" === "+reqObj.action);
                        //if(elem.action === reqObj.action) {
                            
                            //console.log('reqdata stop',elem);
                            let command,
                            server_id = parseInt(elem.server_id),
                            server_name = elem.server_name,
                            server_ip = elem.server_ip,
                            process_id = elem.process_id,
                            process_name = elem.process_name;
                            if(commands.data[reqObj.action] !== undefined) {
                                console.log('commands',commands.data[reqObj.action]);
                                console.log('data',reqObj.data);
                                commands.data[reqObj.action].forEach((commElem)=>{
                                    if(commElem.server_id === server_id) {
                                        command = commElem.command[process_name];
                                    }
                                });
                            }
                            console.log(reqObj.action, server_id, server_ip, server_name, process_name, process_id, command);

                            if(command != undefined) {
                                ssh.connect(servers.data[server_id].conn)
                                .then(() => {
                                    return ssh.execCommand(command);
                                })
                                .then(async (result) => {
                                    console.log('result',result);
                                    if(result != undefined) {
                                        if(result.stderr) {
                                            action_message = '=> '+reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'" but given following error: "'+result.stderr+'"\n';
                                            //action_message_return += reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'" but given following error: "'+result.stderr+'"*';
                                            //console.log('STDERR:', result.stderr);
                                            //result = { status: 400, msg: result.stderr };
                                            //resolve(result.stderr);
                                        } else {
                                            //console.log('STDOUT:', result.stdout);
                                            const query = `UPDATE processes SET status = 0 WHERE id = '${process_id}';`;
                                            await mySqlQueryHandler('hf_rms', query);

                                            action_message = '=> '+reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')" for process "'+process_name+'"\n';
                                            //action_message_return += reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')" for process "'+process_name+'"*';
                                            //result = {status: 200, msg: result.stdout, data: ele};
                                            //resolve(result);
                                        }
                                        fs.appendFile(logFilePath, action_message, err => {
                                            if (err) {
                                                console.error(err);
                                            } else {
                                                // file written successfully
                                            }
                                        });
                                        //return action_message_return;
                                    }
                                })
                                /*.then(() => {
                                    result = {status: 200, msg: action_message_return, data: reqObj.data};
                                    resolve(result);
                                })*/
                                .catch((error) => {
                                    action_message = '=> '+reqObj.action+' Command "'+command+'" did not execute on server "'+server_name+'('+server_ip+')" for process "'+process_name+'" and given following error: "'+error.message+'"\n';
                                    //action_message_return += reqObj.action+' Command "'+command+'" did not execute on server "'+server_name+'('+server_ip+')" for process "'+process_name+'" and given following error: "'+error.message+'"*';
                                    //console.error('Error:', error);
                                    //result = { status: 400, msg: error.message };
                                    //resolve(result)
                                    fs.appendFile(logFilePath, action_message, err => {
                                        if (err) {
                                            console.error(err);
                                        } else {
                                            // file written successfully
                                        }
                                    });
                                    //return action_message_return;
                                })
                            } else {
                                action_message = '=> '+reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'"\n';
                                //action_message_return += reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'"*';
                                fs.appendFile(logFilePath, action_message, err => {
                                    if (err) {
                                        console.error(err);
                                    } else {
                                        // file written successfully
                                    }
                                });
                                //return action_message_return;
                            }
                        /*} else {
                            action_message = '=> '+reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'"\n';
                            //action_message_return += reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')" and process "'+process_name+'"*';
                            fs.appendFile(logFilePath, action_message, err => {
                                if (err) {
                                    console.error(err);
                                } else {
                                    // file written successfully
                                }
                            });
                            //return action_message_return;
                        }*/
                    //});
                });
                break;

            case 'START_ALL':
                console.log('server_ids',server_ids);
                for(let i=0; i<server_ids.length; i++) {
                    //console.log('server_id',server_id);
                    //console.log('commands',commands.data[reqObj.action]);

                    let command,
                    server_id = parseInt(server_ids[i]),
                    server_name = server_names[i],
                    server_ip = server_ips[i];
                    if(commands.data[reqObj.action] !== undefined) {
                        commands.data[reqObj.action].forEach((commElem)=>{
                            if(commElem.server_id === server_id) {
                                command = commElem.command[reqObj.action];
                            }
                        });
                    }
                    console.log(reqObj.action, server_id, server_ip, server_name, command);

                    //commands.data[reqObj.action].forEach(elem => {
                        //if(server_ids[i] === server_id) {
                            if(command != undefined) {
                                let connection = servers.data[server_id].conn;
                                console.log('connection',connection);
                                let con = await ssh.connect(connection);
                                //console.log('con',con);
                                //.then(async () => {
                                //if(isConnected()) {
                                    //return ssh.execCommand(command);
                                    let result = await ssh.execCommand(command);
                                    
                                    if(result != undefined) {
                                        console.log('resulterror',result.stderr);
                                        if(result.stderr) {
                                            action_message = '=> '+reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" but given following error: "'+result.stderr+'"\n';
                                            //action_message_return += reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" but given following error: "'+result.stderr+'"*';
                                            //console.log('STDERR:', result.stderr);
                                            //result = { status: 400, msg: result.stderr };
                                            //resolve(result.stderr);
                                        } else {
                                            //console.log('STDOUT:', result.stdout);
                                            const query = `UPDATE processes SET status = 1 WHERE server_id = '${server_id}';`;
                                            await mySqlQueryHandler('hf_rms', query);

                                            action_message = '=> '+reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')"\n';
                                            //action_message_return += reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')"*';
                                            //result = {status: 200, msg: result.stdout, data: ele};
                                            //resolve(result);
                                        }
                                        console.log('action_message',action_message);
                                        fs.appendFile(logFilePath, action_message, err => {
                                            if (err) {
                                                console.error(err);
                                            } else {
                                                // file written successfully
                                            }
                                        });
                                    }
                                //}
                                /*.then(async (result) => {
                                    console.log('startresult',result);
                                    if(result != undefined) {
                                        if(result.stderr) {
                                            action_message = '=> '+reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" but given following error: "'+result.stderr+'"\n';
                                            //action_message_return += reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" but given following error: "'+result.stderr+'"*';
                                            //console.log('STDERR:', result.stderr);
                                            //result = { status: 400, msg: result.stderr };
                                            //resolve(result.stderr);
                                        } else {
                                            //console.log('STDOUT:', result.stdout);
                                            const query = `UPDATE processes SET status = 1 WHERE server_id = '${server_id}';`;
                                            await mySqlQueryHandler('hf_rms', query);

                                            action_message = '=> '+reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')"\n';
                                            //action_message_return += reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')"*';
                                            //result = {status: 200, msg: result.stdout, data: ele};
                                            //resolve(result);
                                        }
                                        fs.appendFile(logFilePath, action_message, err => {
                                            if (err) {
                                                console.error(err);
                                            } else {
                                                // file written successfully
                                            }
                                        });
                                    }
                                    //return action_message_return;
                                })*/
                                /*.then(() => {
                                    result = {status: 200, msg: action_message_return, data: reqObj.data};
                                    resolve(result);
                                })*/
                                /*.catch((error) => {
                                    action_message = '=> '+reqObj.action+' Command "'+command+'" executed on server "'+server_name+'('+server_ip+')" but given following error: "'+error.message+'"\n';
                                    //action_message_return += reqObj.action+' Command "'+command+'" executed on server "'+server_name+'('+server_ip+')" but given following error: "'+error.message+'"*';
                                    //console.error('Error:', error);
                                    //result = { status: 400, msg: error.message };
                                    //resolve(result)
                                    fs.appendFile(logFilePath, action_message, err => {
                                        if (err) {
                                            console.error(err);
                                        } else {
                                            // file written successfully
                                        }
                                    });
                                    //return action_message_return;
                                })*/
                            } else {
                                action_message = '=> '+reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')"\n';
                                //action_message_return += reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')"*';
                                fs.appendFile(logFilePath, action_message, err => {
                                    if (err) {
                                        console.error(err);
                                    } else {
                                        // file written successfully
                                    }
                                });
                                //return action_message_return;
                            }
                        //}
                    //})
                }
                break;


            case 'STOP_ALL':
                for(let i=0; i<server_ids.length; i++) {
                    //console.log('commands',commands.data[reqObj.action]);


                    let command,
                    server_id = parseInt(server_ids[i]),
                    server_name = server_names[i],
                    server_ip = server_ips[i];
                    if(commands.data[reqObj.action] !== undefined) {
                        //console.log('commands',commands.data[reqObj.action]);
                        //console.log('server_id',server_id);
                        commands.data[reqObj.action].forEach((commElem)=>{
                            if(commElem.server_id === server_id) {
                                //console.log("serv "+commElem.server_id+" === "+server_id);
                                command = commElem.command[reqObj.action];
                            }
                        });
                    }
                    console.log(reqObj.action, server_id, server_ip, server_name, command);
                    //commands.data[reqObj.action].forEach(elem => {
                        //if(server_ids[i] === server_id) {
                            if(command != undefined) {
                                /*
                                ssh.connect(servers.data[server_id].conn)
                                .then(() => {
                                    return ssh.execCommand(command);
                                })
                                .then(async (result) => {
                                    */
                                    let connection = servers.data[server_id].conn;
                                    console.log('connection',connection);
                                    let con = await ssh.connect(connection);
                                    let result = await ssh.execCommand(command);
                                    console.log('stopresult',result);
                                    if(result != undefined) {
                                        if(result.stderr) {
                                            action_message = '=> '+reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" but given following error: "'+result.stderr+'"\n';
                                            //action_message_return += reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" but given following error: "'+result.stderr+'"*';
                                            //console.log('STDERR:', result.stderr);
                                            //result = { status: 400, msg: result.stderr };
                                            //resolve(result.stderr);
                                        } else {
                                            //console.log('STDOUT:', result.stdout);
                                            const query = `UPDATE processes SET status = 0 WHERE server_id = '${server_id}';`;
                                            await mySqlQueryHandler('hf_rms', query);

                                            action_message = '=> '+reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')"\n';
                                            //action_message_return += reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')"*';
                                            //result = {status: 200, msg: result.stdout, data: ele};
                                            //resolve(result);
                                        }
                                        fs.appendFile(logFilePath, action_message, err => {
                                            if (err) {
                                                console.error(err);
                                            } else {
                                                // file written successfully
                                            }
                                        });
                                    }
                                    //return action_message_return;
                                //})
                                /*.then(() => {
                                    result = {status: 200, msg: action_message_return, data: reqObj.data};
                                    resolve(result);
                                })*/
                                /*.catch((error) => {
                                    action_message = '=> '+reqObj.action+' Command "'+command+'" executed on server "'+server_name+'('+server_ip+')" but given following error: "'+error.message+'"\n';
                                    //action_message_return += reqObj.action+' Command "'+command+'" executed on server "'+server_name+'('+server_ip+')" but given following error: "'+error.message+'"*';
                                    //console.error('Error:', error);
                                    //result = { status: 400, msg: error.message };
                                    //resolve(result)
                                    fs.appendFile(logFilePath, action_message, err => {
                                        if (err) {
                                            console.error(err);
                                        } else {
                                            // file written successfully
                                        }
                                    });
                                    //return action_message_return;
                                })*/
                            } else {
                                action_message = '=> '+reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')"\n';
                                //action_message_return += reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')"*';
                                fs.appendFile(logFilePath, action_message, err => {
                                    if (err) {
                                        console.error(err);
                                    } else {
                                        // file written successfully
                                    }
                                });
                                //return action_message_return;
                            }
                        //}
                    //});
                }
                break;


            case 'SQUAREOFF_START':
                for(let i=0; i<server_ids.length; i++) {
                    //console.log('commands',commands.data[reqObj.action]);


                    let command,
                    server_id = parseInt(server_ids[i]),
                    server_name = server_names[i],
                    server_ip = server_ips[i];
                    if(commands.data[reqObj.action] !== undefined) {
                        //console.log('commands',commands.data[reqObj.action]);
                        //console.log('server_id',server_id);
                        commands.data[reqObj.action].forEach((commElem)=>{
                            if(commElem.server_id === server_id) {
                                //console.log("serv "+commElem.server_id+" === "+server_id);
                                command = commElem.command[reqObj.action];
                            }
                        });
                    }
                    command = (reqObj.user_no !== undefined && reqObj.user_no !== '' && reqObj.user_no !== null) ? command+' '+reqObj.user_no : command;
                    console.log(reqObj.action, server_id, server_ip, server_name, command);
                    //commands.data[reqObj.action].forEach(elem => {
                        //if(server_ids[i] === server_id) {
                            if(command != undefined) {
                                /*
                                ssh.connect(servers.data[server_id].conn)
                                .then(() => {
                                    return ssh.execCommand(command);
                                })
                                .then(async (result) => {
                                    */
                                    let connection = servers.data[server_id].conn;
                                    console.log('connection',connection);
                                    try {
                                        let con = await ssh.connect(connection);
                                        let result = await ssh.execCommand(command);
                                        console.log('startresult',result);
                                        if(result != undefined) {
                                            if(result.stderr) {
                                                action_message = '=> '+reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" but given following error: "'+result.stderr+'"\n';
                                                //action_message_return += reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" but given following error: "'+result.stderr+'"*';
                                                //console.log('STDERR:', result.stderr);
                                                //result = { status: 400, msg: result.stderr };
                                                //resolve(result.stderr);
                                            } else {
                                                //console.log('STDOUT:', result.stdout);
                                                //const query = `UPDATE processes SET status = 0 WHERE server_id = '${server_id}';`;
                                                //await mySqlQueryHandler('hf_rms', query);

                                                action_message = '=> '+reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')"\n';
                                                //action_message_return += reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')"*';
                                                //result = {status: 200, msg: result.stdout, data: ele};
                                                //resolve(result);
                                            }
                                            fs.appendFile(logFilePath, action_message, err => {
                                                if (err) {
                                                    console.error(err);
                                                } else {
                                                    // file written successfully
                                                }
                                            });
                                        }
                                    }
                                    catch(error) {
                                        action_message = '=> User authorization fail on server "'+server_name+'('+server_ip+')"\n';
                                        fs.appendFile(logFilePath, action_message, err => {
                                            if (err) {
                                                console.error(err);
                                            } else {
                                                // file written successfully
                                            }
                                        });
                                    }
                                    //return action_message_return;
                                //})
                                /*.then(() => {
                                    result = {status: 200, msg: action_message_return, data: reqObj.data};
                                    resolve(result);
                                })*/
                                /*.catch((error) => {
                                    action_message = '=> '+reqObj.action+' Command "'+command+'" executed on server "'+server_name+'('+server_ip+')" but given following error: "'+error.message+'"\n';
                                    //action_message_return += reqObj.action+' Command "'+command+'" executed on server "'+server_name+'('+server_ip+')" but given following error: "'+error.message+'"*';
                                    //console.error('Error:', error);
                                    //result = { status: 400, msg: error.message };
                                    //resolve(result)
                                    fs.appendFile(logFilePath, action_message, err => {
                                        if (err) {
                                            console.error(err);
                                        } else {
                                            // file written successfully
                                        }
                                    });
                                    //return action_message_return;
                                })*/
                            } else {
                                action_message = '=> '+reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')"\n';
                                //action_message_return += reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')"*';
                                fs.appendFile(logFilePath, action_message, err => {
                                    if (err) {
                                        console.error(err);
                                    } else {
                                        // file written successfully
                                    }
                                });
                                //return action_message_return;
                            }
                        //}
                    //});
                }
                break;


            case 'SQUAREOFF_STOP':
                for(let i=0; i<server_ids.length; i++) {
                    //console.log('commands',commands.data[reqObj.action]);


                    let command,
                    server_id = parseInt(server_ids[i]),
                    server_name = server_names[i],
                    server_ip = server_ips[i];
                    if(commands.data[reqObj.action] !== undefined) {
                        //console.log('commands',commands.data[reqObj.action]);
                        //console.log('server_id',server_id);
                        commands.data[reqObj.action].forEach((commElem)=>{
                            if(commElem.server_id === server_id) {
                                //console.log("serv "+commElem.server_id+" === "+server_id);
                                command = commElem.command[reqObj.action];
                            }
                        });
                    }
                    console.log(reqObj.action, server_id, server_ip, server_name, command);
                    //commands.data[reqObj.action].forEach(elem => {
                        //if(server_ids[i] === server_id) {
                            if(command != undefined) {
                                /*
                                ssh.connect(servers.data[server_id].conn)
                                .then(() => {
                                    return ssh.execCommand(command);
                                })
                                .then(async (result) => {
                                    */
                                    let connection = servers.data[server_id].conn;
                                    console.log('connection',connection);
                                    try {
                                        let con = await ssh.connect(connection);
                                        let result = await ssh.execCommand(command);
                                        console.log('stopresult',result);
                                        if(result != undefined) {
                                            if(result.stderr) {
                                                action_message = '=> '+reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" but given following error: "'+result.stderr+'"\n';
                                                //action_message_return += reqObj.action+' Command "'+command+'" found in database for server "'+server_name+'('+server_ip+')" but given following error: "'+result.stderr+'"*';
                                                //console.log('STDERR:', result.stderr);
                                                //result = { status: 400, msg: result.stderr };
                                                //resolve(result.stderr);
                                            } else {
                                                //console.log('STDOUT:', result.stdout);
                                                //const query = `UPDATE processes SET status = 0 WHERE server_id = '${server_id}';`;
                                                //await mySqlQueryHandler('hf_rms', query);

                                                action_message = '=> '+reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')"\n';
                                                //action_message_return += reqObj.action+' Command "'+command+'" executed successfully on server "'+server_name+'('+server_ip+')"*';
                                                //result = {status: 200, msg: result.stdout, data: ele};
                                                //resolve(result);
                                            }
                                            fs.appendFile(logFilePath, action_message, err => {
                                                if (err) {
                                                    console.error(err);
                                                } else {
                                                    // file written successfully
                                                }
                                            });
                                        }
                                    } catch(error) {
                                        action_message = '=> User authorization fail on server "'+server_name+'('+server_ip+')"\n';
                                        fs.appendFile(logFilePath, action_message, err => {
                                            if (err) {
                                                console.error(err);
                                            } else {
                                                // file written successfully
                                            }
                                        });
                                    }    
                                    //return action_message_return;
                                //})
                                /*.then(() => {
                                    result = {status: 200, msg: action_message_return, data: reqObj.data};
                                    resolve(result);
                                })*/
                                /*.catch((error) => {
                                    action_message = '=> '+reqObj.action+' Command "'+command+'" executed on server "'+server_name+'('+server_ip+')" but given following error: "'+error.message+'"\n';
                                    //action_message_return += reqObj.action+' Command "'+command+'" executed on server "'+server_name+'('+server_ip+')" but given following error: "'+error.message+'"*';
                                    //console.error('Error:', error);
                                    //result = { status: 400, msg: error.message };
                                    //resolve(result)
                                    fs.appendFile(logFilePath, action_message, err => {
                                        if (err) {
                                            console.error(err);
                                        } else {
                                            // file written successfully
                                        }
                                    });
                                    //return action_message_return;
                                })*/
                            } else {
                                action_message = '=> '+reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')"\n';
                                //action_message_return += reqObj.action+' Command not found in database for server "'+server_name+'('+server_ip+')"*';
                                fs.appendFile(logFilePath, action_message, err => {
                                    if (err) {
                                        console.error(err);
                                    } else {
                                        // file written successfully
                                    }
                                });
                                //return action_message_return;
                            }
                        //}
                    //});
                }
                break;


            case 'APPROVE_REQUEST':    
                reqObj.data.forEach(async elem => {
                    let user_id = elem.user_id,
                    access_action_id = elem.access_action_id;
                    access_action_id = elem.access_action_id;

                    //if(access_action_id != undefined) {
                    try {
                        const query = `UPDATE user_access_request SET status = 1 WHERE user_id = '${user_id}' AND access_action_id = '${access_action_id}'`;
                        await mySqlQueryHandler('hf_rms', query);

                        action_message = '=> Request approved successfully .\n';

                        fs.appendFile(logFilePath, action_message, err => {
                            if (err) {
                                console.error(err);
                            } else {
                                // file written successfully
                            }
                        });
                    } 
                    catch(error) {
                        action_message = error;
                        //action_message_return += reqObj.action+' Command "'+command+'" executed on server "'+server_name+'('+server_ip+')" for process "'+process_name+'" and given following error: "'+error.message+'"*';
                        //console.error('Error:', error);
                        //result = { status: 400, msg: error.message };
                        //resolve(result)
                        fs.appendFile(logFilePath, action_message, err => {
                            if (err) {
                                console.error(err);
                            } else {
                                // file written successfully
                            }
                        });
                        //return action_message_return;
                    }
                });
                break;    

        
            default:
                break;
        }
        setInterval(()=>{
            let logData = fs.readFileSync(logFilePath).toString().trim();
            let logDataArr = logData.split('##');
            result = {status: 200, msg: logDataArr[logDataArr.length-1], data: reqObj.data};
            resolve(result);
        },1000);
    });

    function arrayUnique(value, index, array) {
        return array.indexOf(value) === index;
    }
}
module.exports = event_action;