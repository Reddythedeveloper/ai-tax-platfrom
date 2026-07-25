import { Routes, Route } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getClients } from '../data/mockDb';
import NewClientHome from '../pages/NewClientHome';
import ReturningClientHome from '../pages/ReturningClientHome';
import Dashboard from '../pages/Dashboard';
import Messages from '../pages/Messages';
import ReturnReview from '../pages/ReturnReview';
import ReturnStatus from '../pages/ReturnStatus';
import ReviewerHomeStub from '../pages/ReviewerHomeStub';
import ClientsPage from '../pages/ClientsPage';
import ReturnsPage from '../pages/ReturnsPage';
import DocumentsPage from '../pages/DocumentsPage';
import TasksPage from '../pages/TasksPage';

function NotFoundPage() {
  return (
    <div style={{ padding: '4rem 2rem', textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
      <h1 style={{ color: 'var(--danger)', fontSize: '2.5rem', marginBottom: '1rem' }}>404 — Page Not Found</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '2rem' }}>
        The page or URL you requested does not exist in this application.
      </p>
      <a href="/" style={{ backgroundColor: 'var(--accent)', color: '#fff', padding: '10px 20px', borderRadius: '6px', textDecoration: 'none', fontWeight: 600 }}>
        Return to Home / Dashboard
      </a>
    </div>
  );
}

function HomePage() {
  const { currentUser, activeRole } = useSession();
  
  if (!currentUser) return <div style={{ padding: '2rem', color: 'var(--text-primary)' }}>Loading...</div>;
  
  if (activeRole === 'reviewer' || activeRole === 'admin' || activeRole === 'preparer') {
    return <Dashboard />;
  }

  // For taxpayer role, check onboarding status
  if (activeRole === 'taxpayer') {
    const clients = getClients();
    const clientRecord = clients.find(c => c.userId === currentUser.id);
    if (clientRecord && clientRecord.onboardingStatus === 'new') {
      return <NewClientHome />;
    }
    // Returning client
    return <ReturningClientHome />;
  }
  
  // Default for other roles
  return <Dashboard />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/clients" element={<ClientsPage />} />
      <Route path="/clients/:id" element={<ClientsPage />} />
      <Route path="/returns" element={<ReturnsPage />} />
      <Route path="/returns/:id" element={<ReturnReview />} />
      <Route path="/returns/:id/review" element={<ReturnReview />} />
      <Route path="/returns/:id/status" element={<ReturnStatus />} />
      <Route path="/documents" element={<DocumentsPage />} />
      <Route path="/documents/:id" element={<DocumentsPage />} />
      <Route path="/tasks" element={<TasksPage />} />
      <Route path="/tasks/:id" element={<TasksPage />} />
      <Route path="/messages" element={<Messages />} />
      <Route path="/review" element={<Dashboard />} />
      <Route path="/flagged" element={<Dashboard />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
