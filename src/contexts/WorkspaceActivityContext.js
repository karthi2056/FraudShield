import { createContext, useContext } from 'react';

export const WorkspaceActivityContext = createContext(null);

export function useWorkspaceActivity() {
    const context = useContext(WorkspaceActivityContext);
    if (!context) {
        throw new Error('useWorkspaceActivity must be used within WorkspaceActivityProvider');
    }
    return context;
}
