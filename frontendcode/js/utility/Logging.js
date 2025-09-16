import { getTime, logLevel, userInfo } from "./onKeyDown";
import { obj } from "../services/Service";
import { toast } from "react-toastify";

class Logging {
  #arrayLog;

  constructor() {
    this.#arrayLog = [];
    // this.userInfo = userInfo.username;
    // this.logLevel=logLevel;
    this.userInfo = localStorage.getItem("user-info")
      ? JSON.parse(localStorage.getItem("user-info"))
      : { username: "abc", user_type: "view" };
    this.logLevel = localStorage.getItem("log-level")
      ? localStorage.getItem("log-level")
      : "INFO";
  }

  getUserInfo() {
    this.userInfo = localStorage.getItem("user-info")
      ? JSON.parse(localStorage.getItem("user-info"))
      : { username: "abc", user_type: "view" };
    //console.log("userInfo", this.userInfo);
    //return this.userInfo;
  }

  logAutoEvalMessage(
    strategyName,
    limitName,
    limitValue,
    limitThreshold,
    state,
    type,
    mode
  ) {
    let temp =
      type === "normal"
        ? `${this.userInfo.username} : ${this.userInfo.user_type}: ${strategyName} :${limitName} : Used : ${limitValue} : Limit : ${limitThreshold}`
        : `${this.userInfo.username} : ${
            this.userInfo.user_type
          }: ${strategyName} :${limitName} : Used : ${limitValue} : Limit : ${limitThreshold} : Limit breached : ${
            state == "check1"
              ? "Stop trading"
              : state == "check2"
              ? "SquareOff"
              : "Kill App"
          } : Plaform Status : ${mode}`;
    let data = {
      messageType: "AutoEval",
      logLevel: logLevel,
      logMessage: temp,
      actionSource: "Auto",
    };
    this.sendRequest("setLogs", data);
  }

  /*
  logUserSession(message) {
    let temp = `${this.userInfo.username} : ${this.userInfo.user_type} : ${message}`;
    let data = {
      messageType: "UserSession",
      logLevel: logLevel,
      logMessage: temp,
      actionSource: "User",
    };
    this.sendRequest("setLogs", data);
  }
    */

  logUserRiskAction(type, strategyName, actionButton, responseMessage) {
    let temp =
      type === "request"
        ? `${this.userInfo.username} : ${this.userInfo.user_type}: ${strategyName} : ${actionButton} clicked`
        : `${this.userInfo.username} : ${this.userInfo.user_type}: ${strategyName} : ${actionButton} response -- ${responseMessage}`;
    let data = {
      messageType: "UserRiskAction",
      logLevel: type === "request" ? logLevel : "ERROR",
      logMessage: temp,
      actionSource: "User",
    };
    this.sendRequest("setLogs", data);
  }


  setLog(obj) {
    //console.log('userInfoSetLog',this.userInfo);
    let data = {
      user_id: this.userInfo.user_id,
      action: obj.action,
      type: obj.type,
      action_source: obj.action_source,
      message: obj.message,
      response: obj.response   
    };
    //console.log('logData',data);
    this.sendRequest("setLogs", data);
  }


  logDataRequest(type, strategyName, actionButton, responseMessage) {
    let temp =
      type === "request"
        ? `${this.userInfo.username} : ${this.userInfo.user_type}: ${strategyName} : ${actionButton} clicked`
        : `${this.userInfo.username} : ${this.userInfo.user_type}: ${strategyName} : ${actionButton} response -- ${responseMessage}`;
    let data = {
      messageType: "DataRequest",
      logLevel: type === "request" ? logLevel : "ERROR",
      logMessage: temp,
      actionSource: "User",
    };
    this.sendRequest("setLogs", data);
  }

  logUserLimitAction(
    type,
    strategyName,
    limitName,
    limitPrevValue,
    limitCurrentValue,
    responseMessage
  ) {
    let temp =
      type === "request"
        ? `${this.userInfo.username} : ${this.userInfo.user_type}: ${strategyName} : Limit action sent change ${limitName} from ${limitPrevValue} to ${limitCurrentValue}`
        : `${this.userInfo.username} : ${this.userInfo.user_type}: ${strategyName} : Limit changed ${limitName} from ${limitPrevValue} to ${limitCurrentValue} response -- ${responseMessage}`;
    let data = {
      messageType: "UserLimitAction",
      logLevel: type === "request" ? logLevel : "ERROR",
      logMessage: temp,
      actionSource: "User",
    };
    this.sendRequest("setLogs", data);
  }

  sendRequest = async (url, data) => {
    //let reqBody = this.getRequestData(data);
    //console.log(url, "log reqBody111", data);
    await obj
      .postMethod(import.meta.env.VITE_BASE_URL + url, data)
      .then((response) => {
        //return response;
        // console.log("response", response);
      })
      .catch((error) => {
        console.log(error);
        toast.error(error, {
          autoClose: 3000,
        });
      });
  };

  getRequestData(data) {
    let reqData = {
      username: this.userInfo.username,
      user_type: this.userInfo.user_type,
      message_type: data.messageType,
      time: getTime(),
      log_level: data.logLevel ? data.logLevel : "DEBUG",
      action_source: data.actionSource,
      log_message: data.logMessage,
    };
    return reqData;
  }
}

export var logObj = new Logging();
