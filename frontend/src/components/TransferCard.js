import React from "react";

function TransferCard({ transfer }) {

  const formattedDate = new Date(transfer.Date).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  return (
    <div className="transfer-card">
      <div className="card-image">
        <img src="/images/mercato_bk_1.jpg" alt={transfer.Title} style={{width: "100%", height: "auto"}}/>
      </div>
      <hr />
      <div className="card-content">
        <div className="card-title dancing-script">Date</div>
        <p className="datatype-style">{formattedDate}</p>
        <div className="card-title dancing-script">Title</div>
        <p className="datatype-style">{transfer.Title}</p>
        <div className="card-title dancing-script">Content</div>
        <p className="datatype-style"> {transfer.Content}</p>
      </div>
    </div>
  );
}

export default TransferCard;
