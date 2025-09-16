import { useEffect, useState } from "react"; //{ useEffect, useRef, useState } 
import "./style.scss";
import ServerProcess from "../../components/ServerProcess";
import Log from "../Common/log";
import { obj } from "../../services/Service";

/**
 * @description:-
 */
const Dashboard = (props) => {
 //console.log('props',props);
 const [action, setAction] = useState('');
 const fillAction = (action) => {
  setAction(action);
 }
 //console.log('actionD',action)

 const nl2br = (str, is_xhtml) => {
  if (typeof str === 'undefined' || str === null) {
      return '';
  }
  var breakTag = (is_xhtml || typeof is_xhtml === 'undefined') ? '<br />' : '<br>';
  return (str + '').replace(/([^>\r\n]?)(\r\n|\n\r|\r|\n)/g, '$1' + breakTag + '$2');
}

 const openPosData = async () => {
  await obj
    .postMethod(import.meta.env.VITE_BASE_URL + "getOpenPos", {})
    .then((response) => {
      //console.log("response", response.data.data);
      document.getElementById('open_pos_div').innerHTML = nl2br(response.data.data);
    })
    .catch((error) => {
      console.log(error);
    });
};

useEffect(()=>{
  setInterval(() => {
    openPosData();
  }, 1000);
});

const openPosDiv = () => {
  if(document.getElementById('open_pos_div').style.display === "none") {
    document.getElementById('open_pos_div').style.display = "block";
  } else {
    document.getElementById('open_pos_div').style.display = "none";
  }
}
 
 return (
    <div style={{ height: "80vh" }}>
      <ServerProcess fillAction={fillAction} /> 
      <button name="open_pos" id="open_pos" onClick={openPosDiv}>View Open Pos</button>
      <div id="open_pos_div" style={{"display":"none"}}></div>     
      <Log action={action} />
    </div>
  );
};
export default Dashboard;