class ret_values {
  constructor() {
    this.rms_limits_list = [];
    this.rms_limits_map = new Map();
    this.unique_db_hierarchy_map = new Map();
    this.hierarchy_strategy_map = new Map();
    this.hierarchy_used_map = new Map();
    this.rms_hierarchy_used_map = new Map();
    this.final_hierarchy_status = new Map();
    this.final_rms_data = new Map();
    this.ui_data = [];
  }

  async get_rms_limits_list() {
    return JSON.parse(JSON.stringify(this.rms_limits_list));
  }

  async set_rms_limits_list(rms_lmits_data) {
    this.rms_limits_list = JSON.parse(JSON.stringify(rms_lmits_data));
    return JSON.parse(JSON.stringify(this.rms_limits_list));
  }

  async get_rms_limits_map() {
    return this.rms_limits_map;
  }

  async set_rms_limits_map(rms_limits_data_map) {
    this.rms_limits_map = rms_limits_data_map;
    return this.rms_limits_map;
  }

  async get_unique_db_hierarchy_map() {
    return this.unique_db_hierarchy_map;
  }

  async get_unique_db_hierarchy_data(db_name) {
    return this.unique_db_hierarchy_map.get(db_name);
  }

  async set_unique_db_hierarchy_map(unique_db_hierarchy_data_map) {
    this.unique_db_hierarchy_map = unique_db_hierarchy_data_map;
    return this.unique_db_hierarchy_map;
  }
  async set_unique_db_hierarchy_map_has(key) {
    return this.unique_db_hierarchy_map.has(key)
  }

  async get_hierarchy_strategy_map() {
    return this.hierarchy_strategy_map;
  }

  async set_hierarchy_strategy_map(hierarchy_strategy_data_map) {
    this.hierarchy_strategy_map = hierarchy_strategy_data_map;
    return this.hierarchy_strategy_map;
  }

  async get_final_hierarchy_status() {
    return this.final_hierarchy_status;
  }

  async get_final_hierarchy_status_data(key) {
    return this.final_hierarchy_status.get(key);
  }

  async set_final_hierarchy_status(final_hierarchy_status) {
    this.final_hierarchy_status = final_hierarchy_status;
    return this.final_hierarchy_status;
  }

  async get_rms_hierarchy_used_map() {
    return this.rms_hierarchy_used_map;
  }

  async get_rms_hierarchy_used_data(key) {
    return JSON.parse(JSON.stringify(this.rms_hierarchy_used_map.get(key)));
  }

  async set_rms_hierarchy_used_map(rms_hierarchy_used_map) {
    this.rms_hierarchy_used_map = rms_hierarchy_used_map;
    return this.rms_hierarchy_used_map;
  }

  async get_final_rms_map() {
    return this.final_rms_data;
  }

  async set_final_rms_map(final_rms_data) {
    this.final_rms_data = final_rms_data;
    return this.final_rms_data;
  }

  async get_ui_data() {
    return this.ui_data;
  }

  async set_ui_data(ui_data) {
    this.ui_data = ui_data;
    return this.ui_data;
  }
}

module.exports = ret_values;

