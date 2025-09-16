import React, {useState} from 'react'
import {
  AppBar,
  Toolbar,
  Typography,
  Button
} from "@mui/material";
import { authObj } from "../../services/Service";
import { logObj } from "../../utility/Logging";
import { toast } from "react-toastify";
import PersonIcon from "@mui/icons-material/Person";
import { userInfo } from "../../utility/onKeyDown";
import Clock from "../../components/Clock";
import LinearProgress from "@mui/material/LinearProgress";
import LongMenu from './menu';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

function Header(params) {

  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    setLoading(true);
    setTimeout(() => {
      (async () => {
        let response = await authObj.logout(
          import.meta.env.VITE_BASE_URL + "logout"
        );
        setLoading(false);
        //console.log('logout_response',response);
        if (response.data.status === 200) {
          //logObj.logUserSession("log out");
          //Start - Entry in logs
          let logEntryObj = {};
          logEntryObj.action = "LOGOUT";
          logEntryObj.type = "INFO";
          logEntryObj.action_source = "USER";
          logEntryObj.message = response.data.msg;
          logEntryObj.response = `${JSON.stringify(response)}`;
          logObj.setLog(logEntryObj);
          //End - Entry in logs


          toast.success("" + response.data.msg, {
            autoClose: 3000,
          });
          window.location.href = "/hfrms/#/login";
        } else {
          //logObj.logUserSession("got this error on logout : " + response.data.msg);
          //Start - Entry in logs
          let logEntryObj = {};
          logEntryObj.action = "LOGOUT";
          logEntryObj.type = "ERROR";
          logEntryObj.action_source = "USER";
          logEntryObj.message = response.data.msg;
          logEntryObj.response = `${JSON.stringify(response)}`;
          logObj.setLog(logEntryObj);
          //End - Entry in logs


          toast.error(response.data.msg, {
            autoClose: 4000,
          });
        }
      })();
    });
  };

    return (
        <AppBar position="static" style={{ background: "#267abe" }}>
        <Toolbar>
          <LongMenu />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            <PersonIcon />
            NAME: {userInfo.username}
          </Typography>
          
          <Clock />
          <Button
            variant="contained"
            color="error"
            size="medium"
            onClick={handleLogout}
          >
            Logout
            {loading && (
              <LinearProgress
                sx={{
                  position: "absolute",
                  bottom: 0,
                  width: "100%",
                  height: "10%",
                  opacity: 0.4,
                  borderRadius: 4,
                }}
              />
            )}
          </Button>
        </Toolbar>
      </AppBar>
    );
}
export default Header;