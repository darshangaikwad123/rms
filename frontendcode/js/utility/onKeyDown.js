export const onKeyDown = (e) => {
  if (e.key === "Escape" || e.key === "Esc") {
    e.stopPropagation();
  }
};

export const userInfo = localStorage.getItem("user-info")
  ? JSON.parse(localStorage.getItem("user-info"))
  : { username: "abc", user_type: "view" };

export const logLevel = localStorage.getItem("log-level")
  ? localStorage.getItem("log-level")
  : "INFO";

export const getTime = () => {
  let today = new Date();
  let time =
    today.getHours() + ":" + today.getMinutes() + ":" + today.getSeconds();
  return time;
};
