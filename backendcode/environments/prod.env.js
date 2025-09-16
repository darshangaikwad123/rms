const services = {
  mysqlDatabases: [
    {
      name: 'hf_rms',
      host: '192.168.111.74',
      user: 'hfrms',
      password: 'cisco.123',
      database: 'rms',
      port: '3306',
      supportBigNumbers: true,
    }
  ],
  project_path: '/home/monit/hfrms/',
  script_path: '/home/monit/hfrms/scripts/',
  logs_path: '/home/monit/hfrms/logs/',
  kill_script: '/home/monit/hfrms/scripts/mode_change.sh',
  positions_script: '/home/monit/hfrms/scripts/fetch_position.sh',
}

function getConfig(serviceName) {
  return services[serviceName];
}

module.exports = getConfig;
