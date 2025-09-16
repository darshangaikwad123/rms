const services = {
  /*mysqlDatabases: [
    {
      name: 'hf_rms',
      // host: '132.1.16.229',
      host: '192.168.111.74', //'192.168.4.94', 
      user: 'hfrms',
      password: 'cisco.123', //'Rms@321@',
      database: 'rms', //'hf_rms_app_db',
      port: '3306',
      //port: '/var/run/mysqld/mysqld.sock',
      supportBigNumbers: true,
    }
  ],*/
  mysqlDatabases: [
    {
      name: 'hf_rms',
      host: '192.168.4.94', 
      user: 'rms',
      password: 'Rms@321@',
      database: 'rms',
      port: '3306',
      supportBigNumbers: true,
    }
  ],
  project_path: '/home/lenovo/Desktop/projects/hfrms/',
  script_path: '/home/lenovo/Desktop/projects/hfrms/scripts/',
  logs_path: '/home/lenovo/Desktop/projects/hfrms/logs/',
  kill_script: '/home/lenovo/Desktop/projects/hfrms/scripts/mode_change.sh',
  positions_script: '/home/lenovo/Desktop/projects/hfrms/scripts/fetch_position.sh',
  // fetch_position.sh <CM/FNO> <CTCL seprated by,> 
  // ex: fetch_position.sh NSE_FNO 4813,2434
}

function getConfig(serviceName) {
  return services[serviceName];
}

module.exports = getConfig;
