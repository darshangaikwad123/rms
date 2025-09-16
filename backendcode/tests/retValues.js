class ret_values {
  constructor() {
    this.rms_limits_list = [];
  }

  async get_rms_limits_list() {
    return JSON.parse(JSON.stringify(this.rms_limits_list));
  }

  async set_rms_limits_list(rms_lmits_data) {
    this.rms_limits_list = rms_lmits_data;
  }
}

module.exports = ret_values;
