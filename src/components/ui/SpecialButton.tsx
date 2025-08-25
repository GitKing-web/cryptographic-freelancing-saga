"use client"

import * as React from "react"
import "./special-button.css"

export const SpecialButton = ({ onClick, text }: { onClick: () => void, text: string }) => {
  return (
    <button className="learn-more" onClick={onClick}>
      <span className="circle" aria-hidden="true">
        <span className="icon arrow"></span>
      </span>
      <span className="button-text">{text}</span>
    </button>
  );
};