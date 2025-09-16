import React, {useState} from 'react';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MoreVertIcon from '@mui/icons-material/MoreVert';
//import { PublicRoute,PrivateRoute } from "../../utility/publicPrivate";
//import { BrowserRouter, Route, Routes, Navigate, Link } from "react-router-dom";
//import Dashboard from '../Dashboard';

//'User Management',
const options = [
  'Dashboard',
  'Request for Access',
  'My Request',
  'Approve Request',
  'App Logs',
];

const ITEM_HEIGHT = 48;

export default function LongMenu() {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = (option) => {
    console.log('option',option);
    setAnchorEl(null);

    let redirect_url = '/hfrms';
    switch (option.option) {
      case 'User Management':
        redirect_url = '/hfrms/#/user-manage';
        break;

      case 'Dashboard':
        redirect_url = '/hfrms/#/dashboard';
        break;

      case 'Request for Access':
        redirect_url = '/hfrms/#/access-request';
        break;

      case 'My Request':
        redirect_url = '/hfrms/#/my-request';
        break;   

      case 'Approve Request':
        redirect_url = '/hfrms/#/approve-request';
        break;

      case 'App Logs':
        redirect_url = '/hfrms/#/app-logs';
        break;  
    
      default:
        break;
    }
    window.location.href = redirect_url;
  };

  return (
    <div>
      <IconButton
        aria-label="more"
        id="long-button"
        aria-controls={open ? 'long-menu' : undefined}
        aria-expanded={open ? 'true' : undefined}
        aria-haspopup="true"
        onClick={handleClick}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        id="long-menu"
        MenuListProps={{
          'aria-labelledby': 'long-button',
        }}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            style: {
              maxHeight: ITEM_HEIGHT * 4.5,
              width: '20ch',
            },
          },
        }}
      >
        {options.map((option) => (
          <MenuItem key={option} onClick={()=>{handleClose({option})}}>{option}</MenuItem>
        ))}
      </Menu>
    </div>
  );
}