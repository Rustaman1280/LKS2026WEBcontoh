import React from 'react';

const Loading = ({ message }) => {
  return (
    <div className="loading-container">
      <div className="spinner"></div>
      <p>{message || 'Loading...'}</p>
    </div>
  );
};

export default Loading;
