import { PropsWithChildren } from 'react';

export default function DashboardShell({ children }: PropsWithChildren) {
  return (
    <div className="flex h-screen bg-bg text-text">
      {children}
    </div>
  );
}
