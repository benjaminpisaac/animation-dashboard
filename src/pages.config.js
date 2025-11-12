import Dashboard from './pages/Dashboard';
// keep your existing imports above/below

export const pagesConfig = {
  Pages: {
    // keep existing pages here…
    dashboard: Dashboard,        // ← add this line
  },
  Layout,                         // whatever your file already exports
  mainPage: 'dashboard',          // ← optional: make Dashboard the home page
};
