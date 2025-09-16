import axios from "axios";
import { logObj } from "../utility/Logging";
import fileDownload from "js-file-download";
import { toast } from "react-toastify";

//axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;
axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

let auth_token = "Bearer " + localStorage.getItem("token");
export default class Service {
  /**
   *@description:- function is used to do the post request with the data provided by the user. Using axios to get appropriate
   * promise object will be returned.
   * @param {String} url :- url to be appended to the base url to do the post request.
   * @param {JSON} data :- data which is to be sent with the request to the backend.
   * @returns :- Promise object will be returned.
   */
  getMethod = (url) => {
    const headers = {
      Authorization: auth_token,
      "Content-Type": "application/json",
    };
    return axios.post(url, { headers: headers, timeout: 4500 });
  };

  fileMethod = async (url, data) => {
    const headers = {
      Authorization: auth_token,
      "Content-Type": "application/json",
    };
    await axios
      .post(url, data, {
        headers: headers,
      })
      .then((resp) => {
        console.log("resp", resp);
        let stringArray = resp.data.split(
          "--boundary\r\nContent-Type: text/plain\r\n\r\n"
        );
       stringArray.forEach((element) => {
          if (element) {
            let date = new Date()
              .toLocaleString()
              .replaceAll(" ", "")
              .replaceAll("AM", "")
              .replaceAll("PM", "");
            let name = element.includes("NSECM")
              ? "NSECM"
              : element.includes("NSEFO")
              ? "NSEFNO"
              : element.includes("NSECDS")
              ? "NSECDS"
              : element.includes("MCX")
              ? "MCX"
              : "PositionFile";
            console.log("name", name);
            if (name !== "PositionFile") {
              let filename = name + "_" + date + ".txt";
              fileDownload(element, filename);
            } else {
              toast.error("Positions not available!");
            }
          }
        });
      })
      .catch((error) => {
        console.log(error);
        toast.error(error, {
          autoClose: 3000,
        });
        // return Promise.reject(new Error("200"));
      });
  };

  postMethod = (url, data) => {
    const headers = {
      // Authorization: auth_token,
      "Content-Type": "application/json",
    };
    return axios.post(url, data, { headers: headers, timeout: 60 * 1000 });
  };

  /**
   * @description:- function is used to call the login api with the data provided by the user. Using axios to get appropriate response
   * on completion or failure of task
   * @param {string} url_append :- url to be appended to the base url to do the post request
   * @param {JSON} data :- data given by user to be passed with the request
   * @returns :- response on completion of promise which will be either success response or failure error
   */
  login = (url, data) => {
    return axios
      .post(url, data)
      .then((response) => {
        console.log("login", response);
        localStorage.setItem("token", response.data.data.token);
        localStorage.setItem("log-level", response.data.data.log_level);
        localStorage.setItem(
          "user-info",
          JSON.stringify({
            user_id: response.data.data.user_id,
            username: response.data.data.username,
            user_type: response.data.data.user_type,
          })
        );
        return response;
      })
      .catch((error) => {
        console.log(error);
        return error.response;
      });
  };

  /**
   * @description :- function is used to call the logout api. Using axios to get appropriate response on completion or failure of
   * task
   * @param {*} url :- url to be appended to the base url to do the get request
   * @returns :- response on completion of promise which will be either success response or failure error
   */
  logout = (url) => {
    const headers = {
      Authorization: auth_token,
    };
    console.log("logout request sent");
    return axios
      .post(url, "", { headers: headers })
      .then((response) => {
        this.removeStorage();
        return response;
      })
      .catch((error) => {
        if (error.response.data.msg === "Token has expired") {
          localStorage.clear();
        }
        return error.response;
      });
  };

  removeStorage = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user-info");
    localStorage.removeItem("log-level");
  };
}

export var obj = new Service();
export var authObj = new Service();
