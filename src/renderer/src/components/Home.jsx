import { useEffect, useState } from "react";

import "../styles/HomeStyles.css"
import Navbar from "./Navbar";
import Tablas from "./Tablas";
import { useNavigate } from "react-router-dom";
function Home() {
  
  
  return (
    <>
    
    <div className='home'>
      <Navbar/>
    </div>
    </>
  )
}
export default Home;
