const globals = require("../../bin/globals");
const { mySqlQueryHandler, load_app_dbs } = require("../../utils/mysql");

const get_limits = require("./get_limits");
const { array_to_db_string } = require("./utils");
const config = require("../../bin/config");

const eval_limits = require("./resolve_strategy_engine");

async function fin_rms_data() {
  setInterval(async () => {
    const limits = await get_limits();
    //console.log('limits',limits);
    const tmp_limit = JSON.parse(JSON.stringify(limits));
    const tmp_unique_row_app = new Map();
    const tmp_unique_db_hierarchy_map = new Map();
    const tmp_hierarchy_strategy_map = new Map();
    const total = {
      "limits": {
        "id": "Total",
        "strategy_name": "Total",
	      "client_code": "-",
        "platform_status": "-",
        "costing_limit": 0,
        "exposure_limit": 0,
        "position_limit": 0,
        "mtm_limit": 0,
        "margin_limit": 0,
        "hierarchy": 0,
        "engine_id": 0,
        "connect_status": ["-", "-"],
      },
      "used": {
        "nodeName": "Total",
        "position": 0,
        "daily_mtm_ltp": 0,
        "total_margin": 0,
        "total_exposure": 0,
        "sumofcosting": 0,
        "daily_net_quantity": 0,
        "max_margin": 0,
      }
    };
    const tmp_final_rms_data = new Map();
    for (let i = 0; i < tmp_limit.length; i++) {
      const rms_row = tmp_limit[i];
      const hierarchy_value = `${rms_row.hierarchy}`;

      const row_key = `${rms_row.strategy_name}`;
      const rms_row_obj = JSON.parse(JSON.stringify(rms_row));
      tmp_unique_row_app.set(row_key, rms_row_obj);

      const db_ip = rms_row.rms_db_ip.replace(/\./g, '');
      const db_name = `${rms_row.rms_db_name}_${db_ip}_${rms_row.rms_db_port}`;
      if (tmp_unique_db_hierarchy_map.has(db_name)) {
        const tmp = tmp_unique_db_hierarchy_map.get(db_name);
        tmp.push(hierarchy_value);
        tmp_unique_db_hierarchy_map.set(db_name, tmp);
      } else {
        tmp_unique_db_hierarchy_map.set(db_name, [hierarchy_value]);
      }

      tmp_hierarchy_strategy_map.set(rms_row.hierarchy, rms_row.strategy_name);

      const has_db_conn = await globals.ret_values.set_unique_db_hierarchy_map_has(db_name);
      if (!has_db_conn) {
        const db_config = [{
          name: db_name,
          host: rms_row.rms_db_ip,
          user: rms_row.rms_db_user,
          password: rms_row.rms_db_password,
          database: rms_row.rms_db_name,
          port: rms_row.rms_db_port,
          supportBigNumbers: true,
        }];
        await load_app_dbs(db_config);
      }

      let tmp_status = 0;
      if (tmp_final_rms_data.has(row_key)) {
        const tmp_fin_status_data = tmp_final_rms_data.get(row_key);
        tmp_status = tmp_fin_status_data.limits.platform_status;
        tmp_status[rms_row.platform_status] += 1;
      } else {
        tmp_status = [0, 0, 0, 0, 0, 0];
        tmp_status[rms_row.platform_status] += 1;
      }

      let tmp_conn_status = 0;
      if (tmp_final_rms_data.has(row_key)) {
        const tmp_fin_status_data_conn = tmp_final_rms_data.get(row_key);
        tmp_conn_status = tmp_fin_status_data_conn.limits.connect_status;
        const index = rms_row.connect_status == "FALSE" ? 0 : 1;
        tmp_conn_status[index] += 1;
      } else {
        tmp_conn_status = [0, 0];
        const index = rms_row.connect_status == "FALSE" ? 0 : 1;
        tmp_conn_status[index] += 1;
      }

      const key = row_key;
      const tmp = {
        limits: {},
        used: {},
      };
      const limits_tmp = tmp_unique_row_app.get(key);
      tmp.limits = {
        id: (limits_tmp.id).toString(),
        strategy_name: limits_tmp.strategy_name,
	      client_code: limits_tmp.client_code,
        platform_status: tmp_status,
        costing_limit: limits_tmp.costing_limit,
        exposure_limit: limits_tmp.exposure_limit,
        position_limit: limits_tmp.position_limit,
        mtm_limit: limits_tmp.mtm_limit,
        margin_limit: limits_tmp.margin_limit,
        hierarchy: limits_tmp.hierarchy,
        engine_id: limits_tmp.engine_id,
        connect_status: tmp_conn_status,
      };
      tmp_final_rms_data.set(key, tmp);
      // console.log("------> ", rms_row["platform_status"]);
      if (config.keys_to_total.includes("platform_status")) {
        if (total.limits["platform_status"] != "-") {
          total.limits["platform_status"][rms_row["platform_status"]] += 1;
        } else {
          total.limits["platform_status"] = [0, 0, 0, 0, 0, 0];
          total.limits["platform_status"][rms_row["platform_status"]] += 1;
        }
      }
      // console.log("------> ", rms_row["connect_status"]);

      if (config.keys_to_total.includes("connect_status")) {
        if (total.limits["connect_status"][0] != "-") {
          total.limits["connect_status"][rms_row["connect_status"] == "FALSE" ? 0 : 1] += 1;
        } else {
          total.limits["connect_status"] = [0, 0];
          total.limits["connect_status"][rms_row["connect_status"] == "FALSE" ? 0 : 1] += 1;
        }
        console.log("total.limits['connect_status']---> ", total.limits["connect_status"]);
      }
    }
    // console.log("total ---> ", total);
    await globals.ret_values.set_rms_limits_map(tmp_unique_row_app);
    await globals.ret_values.set_unique_db_hierarchy_map(tmp_unique_db_hierarchy_map);

    const tmp_db_map = await globals.ret_values.get_unique_db_hierarchy_map();
    const unique_db_name = Array.from(tmp_db_map.keys());
    const tmp_rms_hierarchy_used_map = new Map();

    for (let j = 0; j < unique_db_name.length; j++) {
      const db_name = unique_db_name[j];
      const unique_db_hierarchy_list = await globals.ret_values.get_unique_db_hierarchy_data(db_name);
      const unique_db_hierarchy_db_string = array_to_db_string(unique_db_hierarchy_list);
      const query = `SELECT 
                        strategy_name as nodeName,
                        position,
                        daily_mtm_ltp,
                        total_margin,
                        total_exposure,
                        sum_of_costing as sumofcosting,
                        daily_net_quantity,
                        max_margin
                      FROM rms_data 
                      WHERE  strategy_name = 'BFLY'`//${unique_db_hierarchy_db_string};`
      // console.log("------------------------>", db_name, query);
      const resp = await mySqlQueryHandler(db_name, query);
      for (let k = 0; k < unique_db_hierarchy_list.length; k++) {
        const node_name = unique_db_hierarchy_list[k];
        const used_limits_index = resp.result.findIndex(obj => {
          if (node_name == obj.nodeName) {
            return obj;
          }
        });
        // console.log("used_limits_index -- ", used_limits_index);
        let used_limits;
        if (used_limits_index == -1) {
          used_limits = {
            "nodeName": node_name,
            "position": 0,
            "daily_mtm_ltp": 0,
            "total_margin": 0,
            "total_exposure": 0,
            "sumofcosting": 0,
            "daily_net_quantity": 0,
            "max_margin": 0
          }
        } else {
          // console.log(resp.result);
          // console.log("resp.result[used_limits_index] ---> ", resp.result[used_limits_index]);
          used_limits = resp.result[used_limits_index];
        }
        // total.used.daily_mtm_ltp += used_limits.daily_mtm_ltp;
        config.keys_to_total.forEach(key => {
          if (used_limits.hasOwnProperty(key) && key != "platform_status" && key != "connect_status") {
            total.used[key] += used_limits[key];
          }
        });
        // used['strategy_name' == 'sum'][used.keys not in config.keys_to_total] = '-'
        tmp_rms_hierarchy_used_map.set(node_name, used_limits);
        const tmp_strategy_name = tmp_hierarchy_strategy_map.get(node_name);
        const tmp_fin_used = tmp_final_rms_data.get(tmp_strategy_name);
        tmp_fin_used.used = used_limits;
        tmp_final_rms_data.set(tmp_strategy_name, tmp_fin_used);
        // eval_limits(tmp_fin_used);
      }
    }
    await globals.ret_values.set_rms_hierarchy_used_map(tmp_rms_hierarchy_used_map);
    await globals.ret_values.set_final_rms_map(tmp_final_rms_data);
    const ui_data_map = await globals.ret_values.get_final_rms_map();
    const ui_data = Array.from(ui_data_map.values());
    // console.log("ui_data ---- > ", ui_data);
    // ui_data[0]["total"] = total;
    const all_used_keys = Object.keys(total.used);
    let difference = all_used_keys
      .filter(x => !config.keys_to_total.includes(x))
      .concat(config.keys_to_total.filter(x => !all_used_keys.includes(x)));
    // console.log("----> ", difference);
    difference.forEach(key => {
      if (total.used.hasOwnProperty(key)) {
        total.used[key] = "-";
      }
    })
    // console.log("total ---- > ", total);
    ui_data.push(total);
    await globals.ret_values.set_ui_data(ui_data);
    // eval_limits(ui_data);
    // const final_ui_data = await globals.ret_values.get_final_rms_map();
    // console.log("------FIN-----> ", JSON.stringify(Array.from(final_ui_data.values())));
  }, config.refresh_interval);
}

module.exports = fin_rms_data;
