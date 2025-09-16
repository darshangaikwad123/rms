import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';

export default function Confirm(props) {

    return (
        <>
            <Dialog
                fullWidth={true}
                open={props.open}
                onClose={()=>{props.openCloseDialog(false)}}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
            >
                <DialogTitle id="alert-dialog-title">
                {"Alert"}
                </DialogTitle>
                <DialogContent>
                <DialogContentText id="alert-dialog-description">
                    <input type='text' name='user_no' id='user_no' placeholder='Account ID' />
                Are you sure to {props.action}?
                </DialogContentText>
                </DialogContent>
                <DialogActions>
                <Button onClick={()=>{props.openCloseDialog(false)}}>NO</Button>
                <Button onClick={()=>{props.handleClick(props.action, document.getElementById('user_no').value); props.openCloseDialog(false);}}>YES</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}