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

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
      <h1 style={{ color: '#e8eaed' }}>{title}</h1>
      <p style={{ color: '#6b7280' }}>This page will be implemented in a later phase.</p>
    </div>
  );
}

function HomePage() {
  const { currentUser, activeRole } = useSession();
  
  if (!currentUser) return <PlaceholderPage title="Loading..." />;
  
  if (activeRole === 'reviewer') {
    return <ReviewerHomeStub />;
  }

  if (activeRole === 'preparer') {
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
  return <PlaceholderPage title="Dashboard" />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/clients" element={<ClientsPage />} />
      <Route path="/clients/:id" element={<PlaceholderPage title="Client Detail" />} />
      <Route path="/returns" element={<ReturnsPage />} />
      <Route path="/returns/:id" element={<PlaceholderPage title="Return Detail" />} />
      <Route path="/returns/:id/review" element={<ReturnReview />} />
      <Route path="/returns/:id/status" element={<ReturnStatus />} />
      <Route path="/documents" element={<DocumentsPage />} />
      <Route path="/documents/:id" element={<PlaceholderPage title="Document Detail" />} />
      <Route path="/tasks" element={<TasksPage />} />
      <Route path="/tasks/:id" element={<PlaceholderPage title="Task Detail" />} />
      <Route path="/messages" element={<Messages />} />
      <Route path="/review" element={<PlaceholderPage title="Review Queue" />} />
      <Route path="/flagged" element={<PlaceholderPage title="Flagged Items" />} />
      <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
    </Routes>
  );
}
