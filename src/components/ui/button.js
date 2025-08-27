import React from "react";

export function Button({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "8px 16px",
        borderRadius: "6px",
        border: "1px solid #ccc",
        background: "#007bff",
        color: "white",
        cursor: "pointer"
      }}
    >
      {children}
    </button>
  );
}
