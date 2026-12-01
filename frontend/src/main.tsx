import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { AvisoDemo } from './AvisoDemo';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AvisoDemo />
    <App />
  </React.StrictMode>,
);
