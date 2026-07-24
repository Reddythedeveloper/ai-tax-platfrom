import { createBrowserRouter, RouteObject } from 'react-router-dom';

/**
 * Router skeleton — Phase 0.
 * All routes point to placeholder components. Actual page content
 * will be built in Phases 1-4.
 */

// Placeholder component for routes not yet implemented
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div style={{ padding: '2rem' }}>
      <h1>{title}</h1>
      <p style={{ color: '#888' }}>This page will be implemented in a later phase.</p>
    </div>
  );
}

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <PlaceholderPage title="Dashboard" />,
  },
  {
    path: '/clients',
    element: <PlaceholderPage title="Clients" />,
  },
  {
    path: '/clients/:id',
    element: <PlaceholderPage title="Client Detail" />,
  },
  {
    path: '/returns/:id',
    element: <PlaceholderPage title="Return Detail" />,
  },
  {
    path: '/documents/:id',
    element: <PlaceholderPage title="Document Detail" />,
  },
  {
    path: '/tasks',
    element: <PlaceholderPage title="Tasks" />,
  },
  {
    path: '/messages',
    element: <PlaceholderPage title="Messages" />,
  },
];

export const router = createBrowserRouter(routes);
