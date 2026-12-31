import React from "react";

function ClubsBar() {
  return (
    <div className="clubs-bar">
      {/* logos empty on purpose */}
      {/* {Array.from({ length: 18 }).map((_, i) => (
        <div key={i} className="club-logo">LOGO</div>
      ))} */}
      {/* <img src="/images/top_5_europe.jpg" alt="Clubs" width={1150} height={20} /> */}
      <img src="/images/meirizio-thumbnail.jpeg" alt="player image" style={{width: "100%", height: "50%", border: "2px solid crimson"}} />
    </div>
  );
}

export default ClubsBar;
