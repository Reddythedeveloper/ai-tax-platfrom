import { RouterProvider } from 'react-router-dom';
import { SessionProvider } from './contexts/SessionContext';
import { router } from './router/routes';

/**
 * App root — Phase 0.
 * Wraps the entire app in SessionProvider (role/user context)
 * and RouterProvider (route-based navigation).
 *
 * SessionProvider sits ABOVE the router so role/user state
 * persists across route changes (Phase0_Blueprint.md Section 7).
 */
function App() {
  return (
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  );
}

export default App;
