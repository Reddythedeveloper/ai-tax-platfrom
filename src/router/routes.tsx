import { Routes, Route } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getClients } from '../data/mockDb';
import NewClientHome from '../pages/NewClientHome';
import PreparerHomeStub from '../pages/PreparerHomeStub';
import ReviewerHomeStub from '../pages/ReviewerHomeStub';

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
    return <PreparerHomeStub />;
  }
  
  // For taxpayer role, check onboarding status
  if (activeRole === 'taxpayer') {
    const clients = getClients();
    const clientRecord = clients.find(c => c.userId === currentUser.id);
    if (clientRecord && clientRecord.onboardingStatus === 'new') {
      return <NewClientHome />;
    }
    // Returning client — show placeholder for now (Phase 2 will build full dashboard)
    return <PlaceholderPage title="My Tax Returns" />;
  }
  
  // Default for other roles
  return <PlaceholderPage title="Dashboard" />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/clients" element={<PlaceholderPage title="Clients" />} />
      <Route path="/clients/:id" element={<PlaceholderPage title="Client Detail" />} />
      <Route path="/returns/:id" element={<PlaceholderPage title="Return Detail" />} />
      <Route path="/documents/:id" element={<PlaceholderPage title="Document Detail" />} />
      <Route path="/tasks" element={<PlaceholderPage title="Tasks" />} />
      <Route path="/tasks/:id" element={<PlaceholderPage title="Task Detail" />} />
      <Route path="/messages" element={<PlaceholderPage title="Messages" />} />
      <Route path="/review" element={<PlaceholderPage title="Review Queue" />} />
      <Route path="/flagged" element={<PlaceholderPage title="Flagged Items" />} />
    </Routes>
  );
}
