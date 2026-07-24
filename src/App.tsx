import { BrowserRouter } from 'react-router-dom';
import { SessionProvider } from './contexts/SessionContext';
import { AppShell } from './components/AppShell';
import AppRoutes from './router/routes';

/**
 * App root — Phase 1.
 * SessionProvider sits ABOVE the router so role/user state
 * persists across route changes (Phase0_Blueprint.md Section 7).
 * AppShell wraps all routes to provide consistent navigation frame.
 * 
 * SIMULATED: No real auth — SessionContext picks default user on mount.
 */
function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <AppShell>
          <AppRoutes />
        </AppShell>
      </BrowserRouter>
    </SessionProvider>
  );
}

export default App;
