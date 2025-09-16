import { useEffect, useState } from "react";
import React from "react";

/**
 * @description :- to keep track of current time.
 * @returns :- current time to be shown on dashboard.
 */
export default function Clock() {
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const intervalID = setInterval(() => tick(), 1000);
    return () => clearInterval(intervalID);
  });

  /**
   * @description:- convert the current date to local time string
   */
  const tick = () => {
    setTime(new Date().toLocaleTimeString());
  };

  return <div style={{margin:"0px 10px"}}>{time}</div>;
}
