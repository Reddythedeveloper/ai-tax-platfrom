export const clientStatusLabels: Record<string, string> = {
  not_started: 'Not Started',
  gathering_docs: 'Gathering Documents',
  in_preparation: 'In Preparation',
  pending_review: 'Under review by your preparer',
  pending_client_action: 'Awaiting your response',
  blocked: 'We need something from you',
  filed: 'Filed'
};

export const getStatusLabel = (status: string, activeRole: string) => {
  // If staff, return raw status (formatted nicely)
  if (activeRole === 'preparer' || activeRole === 'reviewer' || activeRole === 'admin') {
    return status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
  
  // If client, return mapped client-facing label
  return clientStatusLabels[status] || status;
};
