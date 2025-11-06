//my-react-app\src\index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

/*
setting up the index.js file

How to start main index.js from my package.json file. (n.d.). Stack Overflow. https://stackoverflow.com/questions/53890273/how-to-start-main-index-js-from-my-package-json-file

Dupont, K. (2022, December 20). About index.js Files.. DEV Community. https://dev.to/kristiandupont/about-indexjs-files-1iho

*/

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();