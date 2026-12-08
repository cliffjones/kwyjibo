import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import { BASE_URL } from './helpers/constants';
import { RouterApp } from './router-app';
import { MessageSet } from './ui/message/message-set';
import './style/index.scss';

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register(`${BASE_URL}service-worker.js`).catch((error: unknown) => {
    console.error('Unable to register the offline service worker.', error);
  });
}

const root = createRoot(document.getElementById('root')!);
root.render(
  <StrictMode>
    <BrowserRouter basename={BASE_URL}>
      <Routes>
        <Route path="*" element={<RouterApp />} />
      </Routes>
      <MessageSet />
    </BrowserRouter>
  </StrictMode>,
);
