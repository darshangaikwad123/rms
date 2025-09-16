import React, {useState} from 'react';
import { colorSchemeNew } from "../utility/config";
import Button from '@mui/material/Button';
import Confirm from '../views/Common/confirm';

export default (props) => {
  let params = props.params;
  var width = params.colDef.minWidth;
  var field = params.colDef.field;
  const [open, setOpen] = useState(false);
  const openCloseDialog = (open) => {
    setOpen(open);
  };
  return (
    <>
      <Button variant="outlined" onClick={()=>{openCloseDialog(true)}} style={{
        backgroundColor: (props.disable) ? '' : colorSchemeNew[`${field}`],
        color: "black",
        width: {width},
        height: "100%",
        textAlign: "center",
      }} disabled={props.disable}>{field}</Button>
      <Confirm action={field} open={open} openCloseDialog={openCloseDialog} handleClick={props.handleClick} />
    </>
  )
};