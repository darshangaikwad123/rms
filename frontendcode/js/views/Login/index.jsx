import React, { useState } from "react";
import "./style.scss";
import { Box, Typography, Grid } from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { authObj } from "../../services/Service"; //, obj
import { toast } from "react-toastify";
import LinearProgress from "@mui/material/LinearProgress";
import { logObj } from "../../utility/Logging";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setLoading(true);
    let isValid = true;
    if (!password) {
      setPasswordError("Password is required");
      isValid = false;
    } else if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*_])(?=.*[0-9]).{8,}$/.test(
        password
      )
    ) {
      setPasswordError(
        "Must contain lowercase & uppercase letter, number, special characte and atleast 8 character."
      );
      isValid = false;
    } else {
      setPasswordError("");
    }
    if (username && password && !usernameError && !passwordError) {
      console.log("Form submitted successfully!");
    }
    if (isValid) {
      const data = {
        username: username,
        password: password,
      };
      setLoading(true);
      //console.log("logindata", data);
      (async () => {
        let response = await authObj.login(
          import.meta.env.VITE_BASE_URL + "login",
          data
        );
        //console.log('responselogin',response);
        response=response.data;
        //console.log(response.status);
        if (response.status === 200) {
          //console.log(response.data);
          toast.success("welcome " + response.data.username);
          logObj.getUserInfo();
          //logObj.logUserSession("logged in");
          
          //Start - Entry in logs
          let logEntryObj = {};
          logEntryObj.action = "LOGIN";
          logEntryObj.type = "INFO";
          logEntryObj.action_source = "USER";
          logEntryObj.message = response.data.username+" user successfully login ";
          logEntryObj.response = `${JSON.stringify(response)}`;
          logObj.setLog(logEntryObj);
          //End - Entry in logs
          setTimeout(() => {
            window.location.href = "/hfrms/#/dashboard";  
          }, 100);
          
        } else {
          if (response.status === 307) {
            window.location.href = "/hfrms/#/reset-password/:username=" + username;
          } else toast.error(response.msg,{autoClose:4000});
        }
      })();
      setUsername("");
      setPassword("");
      setUsernameError("");
      setPasswordError("");
      setLoading(false);
    } else {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="login-main-form">
      <Typography variant="h2" textAlign="center" className="main-head-login">
        HF RMS Admin
      </Typography>
      <Box
        display="flex"
        flexDirection={"column"}
        maxWidth={450}
        // maxHeight={980}
        justifyContent={"center"}
        margin="auto"
        marginTop={5}
        padding={3}
        bgcolor={"#0078d7"}
        border={"1px solid white"}
        borderRadius={5}
        boxShadow={"8px 8px 10px #9fc5e8 "}
      >
        <div>
          <Grid className="sigin-logo" alignItems={"center"}>
            <AccountCircleIcon
              sx={{
                fontSize: 60,
                bgcolor: "#9fc5e8",
                borderRadius: "3rem",
                marginBottom: ".6rem",
              }}
            />
          </Grid>

          <Typography variant="h4" textAlign="center" className="sub-main-head">
            Log In
          </Typography>
          <input
            type="text"
            className="login-user-input"
            placeholder="Enter UserName"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          {usernameError && <p>{usernameError}</p>}
        </div>

        <div style={{ position: "relative" }}>
          <label htmlFor="password" className="label-name"></label>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter Password"
            className="login-user-input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {showPassword ? (
            <VisibilityIcon
              sx={{
                fontSize: 22,
                cursor: "pointer",
                color: "black !important",
                position: "absolute",
                top: "1rem",
                right: "2rem",
              }}
              onClick={() => setShowPassword(false)}
            />
          ) : (
            <VisibilityOffIcon
              sx={{
                fontSize: 22,
                cursor: "pointer",
                color: "black !important",
                position: "absolute",
                top: "1rem",
                right: "2rem",
              }}
              onClick={() => setShowPassword(true)}
            />
          )}
          {passwordError && <p>{passwordError}</p>}
        </div>
        <button
          type="submit"
          className="input-submit-btn"
          color="primary"
          disabled={loading}
        >
          Submit
          {loading && <LinearProgress />}
        </button>
      </Box>
    </form>
  );
}

export default Login;
