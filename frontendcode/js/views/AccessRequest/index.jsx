import React, {useEffect, useState} from 'react';
import { Button, Checkbox } from '@mui/material';
import { Link } from "react-router-dom"
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import { toast } from "react-toastify";
import { logObj } from '../../utility/Logging';
import { obj } from '../../services/Service';
 
 
const AccessRquest = () => {
    
    const [disableStart, setDisableStart] = useState(false);
    const [disableStop, setDisableStop] = useState(false);
    const [disableStartAll, setDisableStartAll] = useState(false);
    const [disableStopAll, setDisableStopAll] = useState(false);
    const [disableSquareoffStart, setDisableSquareoffStart] = useState(false);
    const [disableSquareoffStop, setDisableSquareoffStop] = useState(false);

    const [labelStart, setLabelStart] = useState('START');
    const [labelStop, setLabelStop] = useState('STOP');
    const [labelStartAll, setLabelStartAll] = useState('START_ALL');
    const [labelStopAll, setLabelStopAll] = useState('STOP_ALL');
    const [labelSquareoffStart, setLabelSquareoffStart] = useState('SQUAREOFF_START');
    const [labelSquareoffStop, setLabelSquareoffStop] = useState('SQUAREOFF_STOP');

    let userInfo = localStorage.getItem("user-info");
    userInfo = JSON.parse(userInfo);
    const getAccessRequest = async () => {
        //console.log("reqObj", reqObj);
        await obj
        .postMethod(import.meta.env.VITE_BASE_URL + 'getAccessRequest', {user_id: userInfo.user_id})
        .then((response) => {
            console.log("User ACL", response.data.data); //JSON.parse(response.config.data).data
            response.data.data.forEach(element => {
            switch (element.action) {
                case 'START':
                setDisableStart(true);
                setLabelStart('START (Request already sent)');
                break;

                case 'STOP':
                setDisableStop(true);
                setLabelStop('STOP (Request already sent)');
                break;
                
                case 'START_ALL':
                setDisableStartAll(true);
                setLabelStartAll('START_ALL (Request already sent)');
                break;
                
                case 'STOP_ALL':
                setDisableStopAll(true);
                setLabelStopAll('STOP_ALL (Request already sent)');
                break;
                
                case 'SQUAREOFF_START':
                setDisableSquareoffStart(true);
                setLabelSquareoffStart('SQUAREOFF_START (Request already sent)');
                break;

                case 'SQUAREOFF_STOP':
                setDisableSquareoffStop(true);
                setLabelSquareoffStop('SQUAREOFF_STOP (Request already sent)');
                break;
            
                default:
                break;
            }
            });
            
        });
    };

    useEffect(()=>{
        getAccessRequest();
    },[]);


    async function handleSubmit(event) {
        event.preventDefault();

        let userInfo = localStorage.getItem("user-info");
        userInfo = JSON.parse(userInfo);
        //console.log('userinfo',userInfo);
        
        let reqObj = {};
        reqObj.user_id = userInfo.user_id;
        let access_request = {};
        if(event.target.start.checked)
            access_request[1] = event.target.start.checked;

        if(event.target.stop.checked)
            access_request[2] = event.target.stop.checked;

        if(event.target.start_all.checked)
            access_request[3] = event.target.start_all.checked;

        if(event.target.stop_all.checked)
            access_request[4] = event.target.stop_all.checked;

        if(event.target.squareoff_start.checked)
            access_request[5] = event.target.squareoff_start.checked;

        if(event.target.squareoff_stop.checked)
            access_request[6] = event.target.squareoff_stop.checked;

        reqObj.access_request = access_request;
        //console.log('reqObj',reqObj);
        await obj
          .postMethod(import.meta.env.VITE_BASE_URL + 'accessRequest', reqObj)
          .then((response) => {
            //console.log("accessRequest Response", response);
            
            //Start - Entry in logs
            let logEntryObj = {};
            logEntryObj.action = 'ACCESS_REQUEST';
            logEntryObj.type = "INFO";
            logEntryObj.action_source = "USER";
            logEntryObj.message = response.data.msg;
            logEntryObj.response = `${JSON.stringify(response)}`;
            logObj.setLog(logEntryObj);
            //End - Entry in logs

            //Start - Reading Log
            toast.success(
              //logEntryObj.message,
              logEntryObj.message,
              {
                style: {width: '300px', height: '100px', textAlign: 'left', verticalAlign: 'top'},
                position: toast.POSITION.BOTTOM_RIGHT,
                autoClose: 4000,
              }
            );
            
            setInterval(()=>{
                window.location.href = '/hfrms/#/my-request';
            }, 4000);
            
          })
          .catch((error) => {
            //Start - Entry in logs
            let logEntryObj = {};
            logEntryObj.action = 'ACCESS_REQUEST';
            logEntryObj.type = "ERROR";
            logEntryObj.action_source = "USER";
            logEntryObj.message = "Error: "+error;
            logEntryObj.response = `${JSON.stringify(error)}`;
            logObj.setLog(logEntryObj);
            //End - Entry in logs
            toast.error(error, {
              autoClose: 3000,
            });
          });
    }
 
    return (
        <div style={{ height: "50vh", width: "50vh"}}>
            <h2>Request for Access</h2>
            <form onSubmit={handleSubmit} action={<Link to="/dashboard" />}>
                <FormGroup>
                    <FormControlLabel control={<Checkbox />} label={labelStart} name='start' disabled={disableStart} />
                    <FormControlLabel control={<Checkbox />} label={labelStop} name='stop' disabled={disableStop} />
                    <FormControlLabel control={<Checkbox />} label={labelStartAll} name='start_all' disabled={disableStartAll} />
                    <FormControlLabel control={<Checkbox />} label={labelStopAll} name='stop_all' disabled={disableStopAll} />
                    <FormControlLabel control={<Checkbox />} label={labelSquareoffStart} name='squareoff_start' disabled={disableSquareoffStart} />
                    <FormControlLabel control={<Checkbox />} label={labelSquareoffStop} name='squareoff_stop' disabled={disableSquareoffStop} />
                </FormGroup>
                <Button variant="outlined" color="secondary" type="submit">Submit Request</Button>
            </form>
        </div>
    )
}
 
export default AccessRquest;