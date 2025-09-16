function array_to_db_string(inp_array) {
  const prefix = '(';
  const suffix = ')';
  let tmp = '';
  inp_array.forEach((elem, index) => {
    if (index == 0) {
      tmp = "'" + elem + "'";
    } else {
      tmp += ",'" + elem + "'";
    }
  });

  const op = `${prefix}${tmp}${suffix}`;
  return op;
}

module.exports = { array_to_db_string };
