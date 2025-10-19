'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

// --- SVG ICONS ---
const PlusIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>);
const TrashIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>);
const LogoutIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>);
const UserIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>);
const TeamIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>);
const InviteIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>);
const RemoveUserIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a7 7 0 00-7 7h14a7 7 0 00-7-7zm-4-1a1 1 0 100-2 1 1 0 000 2zm10-4a1 1 0 100-2 1 1 0 000 2zM21 21l-6-6m0 0l6-6m-6 6l-6 6m6-6l6 6" /></svg>);
const BuildingIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m-1 4h1m5-8h1m-1 4h1m-1 4h1" /></svg>);
const FlagIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6H8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" /></svg>);
const CalendarIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>);
const FilterIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>);
const TableIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18M4 4h16a1 1 0 011 1v14a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1z" /></svg>);
const ViewBoardsIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2m9-3h2a2 2 0 012 2v10a2 2 0 01-2 2h-2a2 2 0 01-2-2V7a2 2 0 012-2z" /></svg>);
const MenuAlt1Icon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h8m-8 6h16" /></svg>);
const ClipboardListIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>);
const PresentationChartBarIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 13v-1m4 1v-3m4 3V8M8 21l4-4 4 4M3 4h18M4 4v12a2 2 0 002 2h12a2 2 0 002-2V4" /></svg>);

// --- Main App Component ---
export default function Home() {
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('authToken');
        if (storedToken) {
            try {
                const decodedUser = JSON.parse(atob(storedToken.split('.')[1]));
                if (decodedUser.exp * 1000 > Date.now()) {
                    setToken(storedToken);
                    setUser(decodedUser);
                } else {
                    localStorage.removeItem('authToken');
                }
            } catch (error) {
                console.error("Failed to decode token:", error);
                localStorage.removeItem('authToken');
            }
        }
        setIsAuthLoading(false);
    }, []);

    const handleLogin = (newToken) => {
        localStorage.setItem('authToken', newToken);
        setToken(newToken);
        const decodedUser = JSON.parse(atob(newToken.split('.')[1]));
        setUser(decodedUser);
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        setToken(null);
        setUser(null);
    };

    if (isAuthLoading) {
        return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Loading...</div>;
    }

    if (!token) {
        return <AuthPage onLogin={handleLogin} />;
    }

    return <Dashboard user={user} token={token} onLogout={handleLogout} />;
}

// --- Authentication Page Component ---
const AuthPage = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setIsSubmitting(true);
        const url = isLogin ? '/api/auth/login' : '/api/auth/register';
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Authentication failed');
            if (isLogin) {
                onLogin(data.token);
            } else {
                setMessage('Registration successful! Please log in.');
                setIsLogin(true);
                setUsername('');
                setPassword('');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
            <div className="w-full max-w-md p-8 space-y-6 bg-slate-800 rounded-lg shadow-lg">
                <h2 className="text-3xl font-bold text-center">{isLogin ? 'Welcome Back!' : 'Create Account'}</h2>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div>
                        <label className="text-sm font-medium text-slate-400">Username</label>
                        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required className="w-full px-3 py-2 mt-1 bg-slate-700 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500" />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-slate-400">Password</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3 py-2 mt-1 bg-slate-700 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500" />
                    </div>
                    {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                    {message && <p className="text-green-400 text-sm text-center">{message}</p>}
                    <button type="submit" disabled={isSubmitting} className="w-full py-2 px-4 bg-sky-600 hover:bg-sky-700 rounded-md font-semibold transition-colors duration-200 disabled:bg-sky-800 disabled:cursor-not-allowed">
                        {isSubmitting ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
                    </button>
                </form>
                <p className="text-center text-sm text-slate-400">
                    {isLogin ? "Don't have an account?" : "Already have an account?"}
                    <button onClick={() => { setIsLogin(!isLogin); setError(''); setMessage(''); }} className="ml-1 font-semibold text-sky-400 hover:underline">
                        {isLogin ? 'Register' : 'Login'}
                    </button>
                </p>
            </div>
        </div>
    );
};

// Define Statuses and their associated styles
const TASK_STATUSES = ['To Do', 'In Progress', 'Partially Completed', 'Completed', 'Incomplete'];
const STATUS_STYLES = {
    'To Do': { bg: 'bg-slate-600/50', text: 'text-slate-300', border: 'border-slate-500', pillBg: 'bg-slate-700' },
    'In Progress': { bg: 'bg-sky-500/20', text: 'text-sky-300', border: 'border-sky-500', pillBg: 'bg-sky-700' },
    'Partially Completed': { bg: 'bg-amber-500/20', text: 'text-amber-300', border: 'border-amber-500', pillBg: 'bg-amber-700' },
    'Completed': { bg: 'bg-green-500/20', text: 'text-green-300', border: 'border-green-500', pillBg: 'bg-green-700' },
    'Incomplete': { bg: 'bg-red-500/20', text: 'text-red-300', border: 'border-red-500', pillBg: 'bg-red-700' } // For overdue display
};

// --- Dashboard Component (Manages Views and Data) ---
const Dashboard = ({ user, token, onLogout }) => {
    // Top-level View State
    const [dashboardView, setDashboardView] = useState('organization'); // 'organization', 'myTasks', 'myAllocations'
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // Global Data State (used across views)
    const [organizations, setOrganizations] = useState([]);
    const [allUserTasks, setAllUserTasks] = useState([]); // All tasks user has access to

    // Contextual State (primarily for Organization View)
    const [teams, setTeams] = useState([]); // Teams for the selected org
    const [selectedOrg, setSelectedOrg] = useState(null); // Full org object
    const [selectedTeam, setSelectedTeam] = useState(null); // Full team object
    const [viewMode, setViewMode] = useState('board'); // Board vs Table for Org view

    // UI State
    const [isLoading, setIsLoading] = useState(true); // Combined loading state
    const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
    const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

    const apiHeaders = { 'Authorization': `Bearer ${token}` };

    // --- Data Fetching Logic ---
    const fetchAllData = useCallback(async (orgToSelect = selectedOrg) => {
        if (!token) return;
        setIsLoading(true);
        let currentSelectedOrg = orgToSelect;
        try {
            // Fetch Orgs and All Tasks concurrently
            const [orgsRes, tasksRes] = await Promise.all([
                fetch('/api/organizations', { headers: apiHeaders }),
                fetch('/api/tasks', { headers: apiHeaders }) // Fetches all tasks user can see
            ]);

            // Process Organizations
            const orgsData = await orgsRes.json();
            let orgsList = [];
            if (orgsData.success) {
                orgsList = orgsData.data;
                setOrganizations(orgsList);
                const orgStillExists = orgsList.some(o => o._id === currentSelectedOrg?._id);
                if (currentSelectedOrg && orgStillExists) {
                    currentSelectedOrg = orgsList.find(o => o._id === currentSelectedOrg._id);
                } else if (orgsList.length > 0) {
                    currentSelectedOrg = orgsList[0];
                } else {
                    currentSelectedOrg = null;
                }
                setSelectedOrg(currentSelectedOrg); // Update state with the final determined org
            } else {
                console.error("Failed to fetch organizations:", orgsData.message);
                if (orgsRes.status === 401) { onLogout(); return; } // Handle auth error
                currentSelectedOrg = null; setSelectedOrg(null); setOrganizations([]);
            }

            // Process All Tasks
            const tasksData = await tasksRes.json();
            if (tasksData.success) {
                setAllUserTasks(tasksData.data); // Store all tasks globally
            } else {
                console.error("Failed to fetch tasks:", tasksData.message);
                if (tasksRes.status === 401) { onLogout(); return; } // Handle auth error
                setAllUserTasks([]);
            }

            // Fetch Teams based on the determined selected org AFTER orgs are processed
            if (currentSelectedOrg) {
                 try {
                    const teamsRes = await fetch(`/api/teams?orgId=${currentSelectedOrg._id}`, { headers: apiHeaders });
                    const teamsData = await teamsRes.json();
                    if (teamsData.success) {
                        setTeams(teamsData.data);
                        // Determine which team should be selected
                        const currentTeamStillExists = teamsData.data.some(t => t._id === selectedTeam?._id);
                        if (selectedTeam && currentTeamStillExists) {
                             const updatedTeam = teamsData.data.find(t => t._id === selectedTeam._id);
                             setSelectedTeam(updatedTeam); // Update team object with fresh data (e.g., members)
                        } else if (teamsData.data.length > 0) {
                            setSelectedTeam(teamsData.data[0]); // Select first team if previous invalid or none selected
                        } else {
                            setSelectedTeam(null); // No teams in this org
                        }
                    } else {
                         console.error("Failed to fetch teams:", teamsData.message);
                         setTeams([]); setSelectedTeam(null);
                         if (teamsRes.status === 401) { onLogout(); return; } // Handle auth error
                    }
                 } catch (teamsError) {
                      console.error("Error fetching teams:", teamsError);
                      setTeams([]); setSelectedTeam(null);
                 }
            } else {
                 // No organization selected, clear teams and selected team
                 setTeams([]);
                 setSelectedTeam(null);
            }

        } catch (error) {
            console.error("Error fetching data:", error);
            // Consider global error state or logout on persistent failure
        } finally {
            setIsLoading(false);
        }
    }, [token, onLogout]); // Only token and logout needed as primary dependencies

    // Initial data fetch on component mount or token change
    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]); // Use fetchAllData in dependency array

    // Effect to fetch teams specifically when selectedOrg changes *after* initial load
    useEffect(() => {
        // Prevent running during initial load (handled by fetchAllData) or if no org selected
        if (isLoading || !selectedOrg?._id) {
            // If no org selected *after* initial load, ensure teams are cleared
            if (!selectedOrg && !isLoading) {
                 setTeams([]);
                 setSelectedTeam(null);
            }
            return;
        }

        const fetchTeamsForOrg = async () => {
            // Indicate loading state specifically for teams if needed
            // setLoadingTeams(true);
            try {
                const teamsRes = await fetch(`/api/teams?orgId=${selectedOrg._id}`, { headers: apiHeaders });
                const teamsData = await teamsRes.json();
                if (teamsData.success) {
                    setTeams(teamsData.data);
                    if (teamsData.data.length > 0) {
                        // Check if the previously selected team is still valid within this org
                        const currentTeamStillExists = teamsData.data.some(t => t._id === selectedTeam?._id);
                        if (!currentTeamStillExists) {
                            setSelectedTeam(teamsData.data[0]); // Select the first team if previous selection is invalid
                        } else {
                            // Refresh the selected team object in case its details (like members) changed
                             const updatedTeam = teamsData.data.find(t => t._id === selectedTeam._id);
                             setSelectedTeam(updatedTeam);
                        }
                    } else {
                        setSelectedTeam(null); // No teams in this newly selected org
                    }
                } else {
                     console.error("Failed to fetch teams for selected org:", teamsData.message);
                     setTeams([]);
                     setSelectedTeam(null);
                     if (teamsRes.status === 401) onLogout(); // Logout on auth error
                }
            } catch (error) {
                console.error("Error fetching teams for selected org:", error);
                 setTeams([]);
                 setSelectedTeam(null);
            } // finally { setLoadingTeams(false); }
        };

        fetchTeamsForOrg();
    }, [selectedOrg?._id, token, onLogout, isLoading]); // Depend on org ID string, token, logout, and loading status


    // --- CRUD Handlers ---
    const handleCreateOrg = useCallback(async (orgName) => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/organizations', { method: 'POST', headers: { ...apiHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({ orgName }) });
            const data = await res.json();
            if (data.success) { setIsOrgModalOpen(false); await fetchAllData(data.data); }
            else { alert(`Error: ${data.message}`); setIsLoading(false); }
        } catch (error) { console.error("Create Org Error:", error); alert("An error occurred."); setIsLoading(false); }
    }, [apiHeaders, fetchAllData]);

    const handleCreateTeam = useCallback(async (teamName) => {
         if (!selectedOrg) { alert("Select org first."); return; }
        try {
            const res = await fetch('/api/teams', { method: 'POST', headers: { ...apiHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({ teamName, organizationId: selectedOrg._id }) });
            const data = await res.json();
            if (data.success) {
                setIsTeamModalOpen(false);
                const teamsRes = await fetch(`/api/teams?orgId=${selectedOrg._id}`, { headers: apiHeaders });
                const teamsData = await teamsRes.json();
                if (teamsData.success) {
                    setTeams(teamsData.data);
                    const newTeam = teamsData.data.find(t => t._id === data.data._id);
                    if(newTeam) setSelectedTeam(newTeam);
                }
            } else { alert(`Error: ${data.message}`); }
        } catch (error) { console.error("Create Team Error:", error); alert("An error occurred."); }
    }, [apiHeaders, selectedOrg]);

    const handleAddTask = useCallback(async (newTaskData) => {
        if (!selectedTeam) return;
        const taskPayload = { ...newTaskData, teamId: selectedTeam._id, teamName: selectedTeam.name };
        try {
            const res = await fetch('/api/tasks', { method: 'POST', headers: { ...apiHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify(taskPayload) });
            const data = await res.json();
            if (data.success) { setAllUserTasks(prev => [...prev, data.data]); setIsTaskModalOpen(false); } // Update global task list
            else { alert(`Error: ${data.message}`); }
        } catch (error) { console.error("Add Task Error:", error); alert("An error occurred."); }
    }, [apiHeaders, selectedTeam]);

    const handleDeleteTask = useCallback(async (taskId) => {
        const originalTasks = [...allUserTasks];
        setAllUserTasks(prev => prev.filter(task => task._id !== taskId)); // Optimistic update global list
        try {
            const res = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE', headers: apiHeaders });
            if (!res.ok) { setAllUserTasks(originalTasks); const data = await res.json(); alert(`Error: ${data.message || 'Could not delete'}`); }
        } catch (error) { setAllUserTasks(originalTasks); console.error("Delete Task Error:", error); alert("An error occurred."); }
    }, [apiHeaders, allUserTasks]);

    const updateTaskStatus = useCallback(async (taskId, newStatus) => {
        const originalTasks = [...allUserTasks];
        const updatedTaskState = allUserTasks.map(task => task._id === taskId ? { ...task, status: newStatus } : task );
        setAllUserTasks(updatedTaskState); // Optimistic update global list
        try {
            const res = await fetch(`/api/tasks/${taskId}`, { method: 'PUT', headers: { ...apiHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) });
            if (!res.ok) { setAllUserTasks(originalTasks); const data = await res.json(); alert(`Error: ${data.message || 'Could not update'}`); }
            else {
                 const updatedTaskData = await res.json();
                 if(updatedTaskData.success) {
                      // Update the global list with the full updated task from backend
                      setAllUserTasks(prevTasks => prevTasks.map(t => t._id === taskId ? updatedTaskData.data : t));
                 } else { setAllUserTasks(originalTasks); } // Revert if backend response indicates failure
            }
        } catch (error) { console.error("Update Status Error:", error); setAllUserTasks(originalTasks); alert("An error occurred."); }
    }, [apiHeaders, allUserTasks]);

    const handleOnDragEnd = useCallback((result) => {
        if (!result.destination) return;
        updateTaskStatus(result.draggableId, result.destination.droppableId);
    }, [updateTaskStatus]);

    const handleStatusChangeFromTable = useCallback((taskId, newStatus) => {
        updateTaskStatus(taskId, newStatus);
    }, [updateTaskStatus]);

    const handleInviteMember = useCallback(async (userIdToAdd) => {
        if (!selectedTeam || !selectedOrg) return;
        try {
            const res = await fetch(`/api/teams/${selectedTeam._id}/members`, { method: 'POST', headers: { ...apiHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({ userIdToAdd }) });
            const data = await res.json();
            if(data.success) {
                // Refetch teams for the current org ONLY
                const teamsRes = await fetch(`/api/teams?orgId=${selectedOrg._id}`, { headers: apiHeaders });
                const teamsData = await teamsRes.json();
                if (teamsData.success) {
                    setTeams(teamsData.data);
                    const updatedSelectedTeam = teamsData.data.find(t => t._id === selectedTeam._id);
                    if (updatedSelectedTeam) setSelectedTeam(updatedSelectedTeam);
                }
                setIsInviteModalOpen(false);
            } else { alert(`Error: ${data.message}`); }
        } catch (error) { console.error("Invite Error:", error); alert("An error occurred."); }
    }, [apiHeaders, selectedOrg, selectedTeam]);

    const handleRemoveMember = useCallback(async (memberIdToRemove) => {
        if (!selectedTeam || !selectedOrg || !window.confirm("Remove member?")) return;
        try {
            const res = await fetch(`/api/teams/${selectedTeam._id}/members?memberId=${memberIdToRemove}`, { method: 'DELETE', headers: apiHeaders });
            const data = await res.json();
            if (data.success) {
                // Refetch teams for the current org ONLY
                const teamsRes = await fetch(`/api/teams?orgId=${selectedOrg._id}`, { headers: apiHeaders });
                const teamsData = await teamsRes.json();
                if (teamsData.success) {
                    setTeams(teamsData.data);
                    const updatedSelectedTeam = teamsData.data.find(t => t._id === selectedTeam._id);
                    if (updatedSelectedTeam) setSelectedTeam(updatedSelectedTeam);
                    else if (teamsData.data.length > 0) setSelectedTeam(teamsData.data[0]);
                    else setSelectedTeam(null);
                }
            } else { alert(`Error: ${data.message}`); }
        } catch (error) { console.error("Remove Member Error:", error); alert("An error occurred."); }
    }, [apiHeaders, selectedOrg, selectedTeam]);

    // --- Derived State for Org View ---
    const teamMembers = useMemo(() => selectedTeam?.members || [], [selectedTeam]);
    const currentUserRole = useMemo(() => teamMembers.find(member => member.userId === user.id)?.role, [teamMembers, user.id]);

    // --- RENDER ---
    return (
        <div className="bg-slate-900 text-white min-h-screen flex max-h-screen overflow-hidden relative">
            {/* Sidebar */}
            <aside className={`absolute top-0 left-0 h-full bg-slate-800 z-30 flex flex-col justify-between overflow-hidden transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-64 p-4' : 'w-0 p-0'}`}>
                {/* Top Section (Scrollable) */}
                <div className="overflow-y-auto overflow-x-hidden flex-1 no-scrollbar pb-4">
                    <div className="flex items-center mb-6 p-2">
                        <div className="bg-sky-500 p-2 rounded-lg mr-3">💎</div>
                        <h1 className="text-xl font-bold whitespace-nowrap">JewelFlow</h1>
                    </div>

                    {/* Main Navigation */}
                    <nav className="space-y-1 mb-4">
                        <h3 className="px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 whitespace-nowrap">Views</h3>
                        <button onClick={() => setDashboardView('myTasks')} className={`w-full text-left flex items-center p-2 rounded-lg transition-colors text-sm ${dashboardView === 'myTasks' ? 'bg-slate-700' : 'hover:bg-slate-700'}`}><ClipboardListIcon className="w-5 h-5 mr-2 flex-shrink-0" /> <span className="truncate">My Tasks</span></button>
                        <button onClick={() => setDashboardView('myAllocations')} className={`w-full text-left flex items-center p-2 rounded-lg transition-colors text-sm ${dashboardView === 'myAllocations' ? 'bg-slate-700' : 'hover:bg-slate-700'}`}><PresentationChartBarIcon className="w-5 h-5 mr-2 flex-shrink-0" /> <span className="truncate">My Allocations</span></button>
                        <button onClick={() => setDashboardView('organization')} className={`w-full text-left flex items-center p-2 rounded-lg transition-colors text-sm ${dashboardView === 'organization' ? 'bg-slate-700' : 'hover:bg-slate-700'}`}><BuildingIcon className="w-5 h-5 mr-2 flex-shrink-0" /> <span className="truncate">Organization</span></button>
                    </nav>

                    {/* Contextual Section for Organization View */}
                    {dashboardView === 'organization' && (
                        <>
                            <div className="border-t border-slate-700 my-4"></div>
                            {/* Org Selector */}
                            <div className="mb-4">
                                <h3 className="px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 whitespace-nowrap">Organization</h3>
                                <select
                                    onChange={(e) => {
                                        const newOrg = organizations.find(org => org._id === e.target.value);
                                        setSelectedOrg(newOrg);
                                        setSelectedTeam(null); // Reset team when org changes
                                    }}
                                    value={selectedOrg?._id || ''}
                                    className="w-full bg-slate-700 p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                                    disabled={organizations.length === 0 && !isLoading}
                                >
                                     {isLoading && organizations.length === 0 && <option>Loading Orgs...</option>}
                                     {!isLoading && organizations.length === 0 && <option>No organizations yet</option>}
                                     {organizations.map(org => <option key={org._id} value={org._id}>{org.name}</option>)}
                                </select>
                                <button onClick={() => setIsOrgModalOpen(true)} className="w-full flex items-center p-2 mt-2 text-sm text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors">
                                    <PlusIcon className="w-4 h-4 mr-2" /> <span className="whitespace-nowrap">Create Organization</span>
                                </button>
                            </div>

                            {/* Teams List */}
                            {selectedOrg && (
                                <nav className="space-y-1 mb-4">
                                     <h3 className="px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 whitespace-nowrap">Teams</h3>
                                     {teams.map(team => (
                                        <button key={team._id} onClick={() => setSelectedTeam(team)} className={`w-full text-left flex items-center justify-between p-2 rounded-lg transition-colors text-sm ${selectedTeam?._id === team._id ? 'bg-slate-700' : 'hover:bg-slate-700'}`}>
                                            <span className="flex items-center truncate"><TeamIcon className="w-5 h-5 mr-2 flex-shrink-0" /> <span className="truncate">{team.name}</span></span>
                                            <span className="text-xs bg-slate-600 rounded-full px-2 py-0.5 ml-2 flex-shrink-0">{team.members?.length || 0}</span>
                                        </button>
                                     ))}
                                     <button onClick={() => setIsTeamModalOpen(true)} className="w-full flex items-center p-2 mt-1 text-sm text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors" disabled={!selectedOrg}>
                                        <PlusIcon className="w-4 h-4 mr-2" /> <span className="whitespace-nowrap">Create Team</span>
                                     </button>
                                </nav>
                            )}

                            {/* Team Members Panel */}
                            {selectedTeam && (
                                <div className="bg-slate-900/50 rounded-lg p-3 mt-4 border border-slate-700">
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="font-semibold text-sm whitespace-nowrap">Members ({Array.isArray(teamMembers) ? teamMembers.length : 0})</h3>
                                        {currentUserRole === 'Lead' && (
                                            <button onClick={() => setIsInviteModalOpen(true)} className="flex items-center bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded-lg text-xs font-semibold transition-colors">
                                                <InviteIcon className="w-4 h-4 mr-1" /> Invite
                                            </button>
                                        )}
                                    </div>
                                    <div className="space-y-2 max-h-32 overflow-y-auto pr-2 no-scrollbar">
                                        {Array.isArray(teamMembers) && teamMembers.length > 0 ? teamMembers.map(member => (
                                            <div key={member.userId} className="flex items-center justify-between bg-slate-700/50 p-2 rounded-md text-xs">
                                                <div className="flex items-center truncate">
                                                    <UserIcon className="w-5 h-5 mr-2 text-slate-400 flex-shrink-0" />
                                                    <span className="font-medium truncate">{member.username || '...'}</span>
                                                    {member.role === 'Lead' && <span className="text-xs bg-sky-500/50 text-sky-200 px-2 py-0.5 rounded-full ml-2 flex-shrink-0">Lead</span>}
                                                </div>
                                                {currentUserRole === 'Lead' && member.userId !== user.id && (
                                                    <button onClick={() => handleRemoveMember(member.userId)} className="text-slate-500 hover:text-red-400 p-1 rounded-full opacity-50 hover:opacity-100 transition-opacity flex-shrink-0"><RemoveUserIcon className="w-4 h-4" /></button>
                                                )}
                                            </div>
                                        )) : (
                                            <p className="text-slate-400 text-xs">No members yet.</p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Bottom Section */}
                 <div className="border-t border-slate-700 pt-4 mt-4 flex-shrink-0">
                     <div className="flex items-center p-2 mb-2">
                        <UserIcon className="w-8 h-8 mr-3 text-slate-400 flex-shrink-0" />
                        <div className="truncate">
                            <p className="font-semibold text-sm truncate">{user?.username}</p>
                            <p className="text-xs text-slate-400">{currentUserRole || 'Member'}</p>
                        </div>
                    </div>
                    <button onClick={onLogout} className="w-full flex items-center justify-center p-2 text-sm bg-slate-700 hover:bg-red-500 rounded-lg transition-colors">
                        <LogoutIcon className="w-5 h-5 mr-2" /> <span className="whitespace-nowrap">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${isSidebarOpen ? 'ml-64' : 'ml-0'}`}>
                {isLoading ? ( <div className="flex items-center justify-center h-full text-slate-400">Loading Application...</div> ) :
                 dashboardView === 'organization' ? <OrganizationView {...{ user, token, organizations, teams, allUserTasks, selectedOrg, selectedTeam, setSelectedTeam, viewMode, setViewMode, teamMembers, currentUserRole, handleOnDragEnd, handleDeleteTask, handleStatusChangeFromTable, setIsTaskModalOpen, setIsTeamModalOpen, setIsInviteModalOpen, onLogout, setIsSidebarOpen, statusFilter, setStatusFilter, priorityFilter, setPriorityFilter, assigneeFilter, setAssigneeFilter, sortBy, setSortBy }} /> :
                 dashboardView === 'myTasks' ? <MyTasksView user={user} apiHeaders={apiHeaders} onLogout={onLogout} setIsSidebarOpen={setIsSidebarOpen} updateTaskStatus={updateTaskStatus} teamMembers={teamMembers} /> :
                 dashboardView === 'myAllocations' ? <MyAllocationsView user={user} apiHeaders={apiHeaders} onLogout={onLogout} setIsSidebarOpen={setIsSidebarOpen} updateTaskStatus={updateTaskStatus} teamMembers={teamMembers} /> : null
                }
            </main>

            {/* All Modals */}
            {isOrgModalOpen && <AddOrgModal onClose={() => setIsOrgModalOpen(false)} onCreateOrg={handleCreateOrg} />}
            {isTeamModalOpen && <AddTeamModal onClose={() => setIsTeamModalOpen(false)} onCreateTeam={handleCreateTeam} />}
            {isTaskModalOpen && <AddTaskModal onClose={() => setIsTaskModalOpen(false)} onAddTask={handleAddTask} team={selectedTeam} currentUserRole={currentUserRole} currentUserId={user.id} />}
            {isInviteModalOpen && <InviteMemberModal token={token} onClose={() => setIsInviteModalOpen(false)} onInvite={handleInviteMember} />}
        </div>
    );
};


// --- View Components ---

// Organization View: Renders Filters, Board/Table Toggle, and the selected view
const OrganizationView = ({
    user, token, teams, allUserTasks, selectedOrg, selectedTeam, viewMode, setViewMode,
    teamMembers, currentUserRole, handleOnDragEnd, handleDeleteTask, handleStatusChangeFromTable,
    setIsTaskModalOpen, setIsSidebarOpen,
    statusFilter, setStatusFilter, priorityFilter, setPriorityFilter, assigneeFilter, setAssigneeFilter, sortBy, setSortBy
}) => {

    const isTeamLead = currentUserRole === 'Lead';

    // Apply filters and sorting
    const processedTasks = useMemo(() => {
        if (!selectedTeam) return [];
        let tasksToProcess = allUserTasks
            .filter(task => task.teamId === selectedTeam._id)
            .filter(task => {
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';
                const displayStatus = isOverdue ? 'Incomplete' : task.status;
                if (statusFilter && displayStatus !== statusFilter) return false;
                if (priorityFilter && task.priority !== priorityFilter) return false;
                if (assigneeFilter && (!task.assignees || !task.assignees.includes(assigneeFilter))) return false;
                return true;
            });

        tasksToProcess.sort((a, b) => {
            const [field, direction] = sortBy.split('-');
            let valA = a[field]; let valB = b[field];
            const dir = direction === 'asc' ? 1 : -1;
            if (field === 'dueDate' || field === 'createdAt') {
                valA = valA ? new Date(valA).getTime() : (direction === 'asc' ? Infinity : -Infinity);
                valB = valB ? new Date(valB).getTime() : (direction === 'asc' ? Infinity : -Infinity);
            }
             if (field === 'priority') {
                const priorityMap = { 'High': 3, 'Medium': 2, 'Low': 1 };
                valA = priorityMap[valA] || 0; valB = priorityMap[valB] || 0;
             }
            if (valA < valB) return -1 * dir; if (valA > valB) return 1 * dir;
            const dateA = new Date(a.createdAt).getTime(); const dateB = new Date(b.createdAt).getTime();
            if (dateA < dateB) return 1; if (dateA > dateB) return -1;
            return 0;
        });
        return tasksToProcess;
    }, [allUserTasks, selectedTeam, statusFilter, priorityFilter, assigneeFilter, sortBy]);

    const columns = useMemo(() => {
        const grouped = {}; TASK_STATUSES.forEach(status => grouped[status] = []);
        processedTasks.forEach(task => {
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';
            const displayStatus = isOverdue ? 'Incomplete' : task.status;
            if (grouped.hasOwnProperty(displayStatus)) grouped[displayStatus].push(task);
            else grouped['To Do'].push(task);
        });
        TASK_STATUSES.forEach(status => { if (!grouped[status]) grouped[status] = []; });
        return grouped;
    }, [processedTasks]);

    return (
        <>
            <header className="flex justify-between items-center mb-6 flex-shrink-0 p-6 pb-0">
                <div className="flex items-center">
                    <button onClick={() => setIsSidebarOpen(prev => !prev)} className="p-2 mr-4 rounded-full bg-slate-800 hover:bg-slate-700"><MenuAlt1Icon className="w-6 h-6" /></button>
                    <div>
                        <h2 className="text-3xl font-bold">{selectedTeam ? selectedTeam.name : selectedOrg ? 'Select a Team' : 'Select Organization'}</h2>
                        <p className="text-slate-400">{selectedOrg ? `Part of ${selectedOrg.name}` : 'Create or select an organization.'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                     <div className="flex items-center bg-slate-800 p-1 rounded-lg">
                         <button onClick={() => setViewMode('board')} className={`px-3 py-1 text-sm rounded-md flex items-center gap-2 ${viewMode === 'board' ? 'bg-sky-600' : 'hover:bg-slate-700'}`}><ViewBoardsIcon className="w-5 h-5" /> Board</button>
                         <button onClick={() => setViewMode('table')} className={`px-3 py-1 text-sm rounded-md flex items-center gap-2 ${viewMode === 'table' ? 'bg-sky-600' : 'hover:bg-slate-700'}`}><TableIcon className="w-5 h-5" /> Table</button>
                     </div>
                    {selectedTeam && ( <button onClick={() => setIsTaskModalOpen(true)} className="flex items-center bg-sky-600 hover:bg-sky-700 px-4 py-2 rounded-lg font-semibold"><PlusIcon className="w-5 h-5 mr-2" /> Add Task</button> )}
                </div>
            </header>
            <div className="flex-1 overflow-auto p-6 pt-0">
                 {selectedTeam && (
                    <div className="mb-6 p-4 bg-slate-800 rounded-lg flex flex-wrap gap-x-4 gap-y-2 items-center flex-shrink-0 text-sm sticky top-0 z-10 shadow-lg">
                         <FilterIcon className="w-5 h-5 text-slate-400 mr-1"/>
                         <span className="font-semibold mr-1">Filter:</span>
                         <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-slate-700 p-1.5 rounded focus:outline-none focus:ring-1 focus:ring-sky-500 appearance-none">
                             <option value="">Status: All</option>
                             {TASK_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                         </select>
                         <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="bg-slate-700 p-1.5 rounded focus:outline-none focus:ring-1 focus:ring-sky-500 appearance-none">
                             <option value="">Priority: All</option><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option>
                         </select>
                         <select value={assigneeFilter} onChange={e => setAssigneeFilter(e.target.value)} className="bg-slate-700 p-1.5 rounded focus:outline-none focus:ring-1 focus:ring-sky-500 appearance-none">
                             <option value="">Assignee: All</option>
                             {Array.isArray(teamMembers) && teamMembers.map(member => ( <option key={member.userId} value={member.userId}>{member.username}</option> ))}
                         </select>
                         <div className="w-px h-5 bg-slate-600 mx-2"></div>
                         <span className="font-semibold mr-1">Sort:</span>
                         <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="bg-slate-700 p-1.5 rounded focus:outline-none focus:ring-1 focus:ring-sky-500 appearance-none">
                            <option value="createdAt-desc">Newest First</option><option value="createdAt-asc">Oldest First</option><option value="dueDate-asc">Due Date (Asc)</option><option value="dueDate-desc">Due Date (Desc)</option><option value="priority-desc">Priority (High-Low)</option><option value="priority-asc">Priority (Low-High)</option>
                         </select>
                         {(statusFilter || priorityFilter || assigneeFilter) && ( <button onClick={() => { setStatusFilter(''); setPriorityFilter(''); setAssigneeFilter(''); }} className="text-xs text-slate-400 hover:text-white underline ml-auto">Clear Filters</button> )}
                    </div>
                 )}
                 <div className="h-full">
                     {!selectedOrg ? ( <div className="text-center text-slate-400 mt-16 flex-1"><h3 className="text-xl font-semibold">Welcome!</h3><p>Create or select an organization.</p></div> )
                    : !selectedTeam ? ( <div className="text-center text-slate-400 mt-16 flex-1"><h3 className="text-xl font-semibold">{selectedOrg.name}</h3><p>Create or select a team.</p></div> )
                    : viewMode === 'board' ? ( <KanbanView columns={columns} handleOnDragEnd={handleOnDragEnd} user={user} isTeamLead={isTeamLead} handleDeleteTask={handleDeleteTask} /> )
                    : ( <TableView tasks={processedTasks} teamMembers={teamMembers} user={user} isTeamLead={isTeamLead} handleDeleteTask={handleDeleteTask} onStatusChange={handleStatusChangeFromTable} /> )
                    }
                 </div>
            </div>
        </>
    );
};

// Component for "My Tasks" view
const MyTasksView = ({ user, apiHeaders, onLogout, setIsSidebarOpen, updateTaskStatus, teamMembers: allTeamMembersMeta }) => { // Pass teamMembers for assignee lookup
    const [myTasks, setMyTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    // Add sort state if needed for this view
    const [mySortBy, setMySortBy] = useState('dueDate-asc'); // Default sort for My Tasks

     useEffect(() => {
        const fetchTasks = async () => {
            setIsLoading(true);
            try {
                const res = await fetch('/api/tasks/assigned-to-me', { headers: apiHeaders });
                if (res.status === 401) { onLogout(); return; }
                const data = await res.json();
                if (data.success) {
                     // Apply sorting immediately after fetching
                     const sortedTasks = [...data.data].sort((a, b) => {
                         const [field, direction] = mySortBy.split('-');
                         let valA = a[field]; let valB = b[field];
                         const dir = direction === 'asc' ? 1 : -1;
                         if (field === 'dueDate' || field === 'createdAt') {
                             valA = valA ? new Date(valA).getTime() : (direction === 'asc' ? Infinity : -Infinity);
                             valB = valB ? new Date(valB).getTime() : (direction === 'asc' ? Infinity : -Infinity);
                         }
                         if (valA < valB) return -1 * dir; if (valA > valB) return 1 * dir;
                         return 0;
                     });
                    setMyTasks(sortedTasks);
                } else console.error("Fetch assigned failed:", data.message);
            } catch (error) { console.error("Error fetching assigned tasks:", error); }
            finally { setIsLoading(false); }
        };
        fetchTasks();
    }, [apiHeaders, onLogout, mySortBy]); // Refetch if sort changes

    // No delete permission check needed here as API handles it implicitly (must be assignee)
    const handleDelete = async (taskId) => {
        const originalTasks = [...myTasks];
        setMyTasks(prev => prev.filter(t => t._id !== taskId));
         try {
            const res = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE', headers: apiHeaders });
            if (!res.ok) { setMyTasks(originalTasks); const d = await res.json(); alert(`Err: ${d.message}`); }
        } catch (e) { setMyTasks(originalTasks); alert("Err"); }
    };

    const handleStatusChange = (taskId, newStatus) => {
         updateTaskStatus(taskId, newStatus); // Use the globally passed function
         // Optimistically update local state as well for immediate feedback
         setMyTasks(prevTasks => prevTasks.map(t => t._id === taskId ? {...t, status: newStatus} : t));
    };


    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <header className="flex items-center mb-6 flex-shrink-0 p-6 pb-0">
                <button onClick={() => setIsSidebarOpen(prev => !prev)} className="p-2 mr-4 rounded-full bg-slate-800 hover:bg-slate-700"><MenuAlt1Icon className="w-6 h-6" /></button>
                <div><h2 className="text-3xl font-bold">My Tasks</h2><p className="text-slate-400">All tasks assigned to you.</p></div>
                 {/* Optional: Add Sort control for My Tasks */}
                 <div className="ml-auto flex items-center gap-2 text-sm">
                      <span className="font-semibold">Sort By:</span>
                     <select value={mySortBy} onChange={e => setMySortBy(e.target.value)} className="bg-slate-700 p-1.5 rounded focus:outline-none focus:ring-1 focus:ring-sky-500 appearance-none">
                        <option value="dueDate-asc">Due Date (Soonest)</option>
                        <option value="createdAt-desc">Newest</option>
                        <option value="priority-desc">Priority</option>
                    </select>
                 </div>
            </header>
            <div className="flex-1 overflow-auto p-6 pt-0">
                {isLoading ? <div className="text-center pt-10">Loading My Tasks...</div>
                 : myTasks.length === 0 ? <div className="text-center pt-10 text-slate-400">No tasks assigned to you yet.</div>
                 : <TableView tasks={myTasks} teamMembers={allTeamMembersMeta} user={user} isTeamLead={false} handleDeleteTask={handleDelete} onStatusChange={handleStatusChange} />
                }
            </div>
        </div>
    );
};

// Component for "My Allocations" view
const MyAllocationsView = ({ user, apiHeaders, onLogout, setIsSidebarOpen, updateTaskStatus, teamMembers: allTeamMembersMeta }) => {
    const [allocatedTasks, setAllocatedTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAssigneeData, setSelectedAssigneeData] = useState(null); // { name: '...', tasks: [...] }

     useEffect(() => {
        const fetchTasks = async () => {
            setIsLoading(true);
            try {
                const res = await fetch('/api/tasks/created-by-me', { headers: apiHeaders });
                if (res.status === 401) { onLogout(); return; }
                const data = await res.json();
                if (data.success) setAllocatedTasks(data.data);
                else console.error("Fetch allocated failed:", data.message);
            } catch (error) { console.error("Error fetching allocated tasks:", error); }
            finally { setIsLoading(false); }
        };
        fetchTasks();
    }, [apiHeaders, onLogout]);

    // Group tasks by assignee for the summary view
    const summary = useMemo(() => {
        const byAssignee = {};
        allocatedTasks.forEach(task => {
            if (!task.assignees || task.assignees.length === 0) {
                 if (!byAssignee['unassigned']) byAssignee['unassigned'] = { id: 'unassigned', name: 'Unassigned', tasks: [] };
                 byAssignee['unassigned'].tasks.push(task);
                 return;
            }
            // Group by the *first* assignee for simplicity in summary, details show all
             const firstAssignee = task.assignees[0];
             if (!byAssignee[firstAssignee._id]) byAssignee[firstAssignee._id] = { id: firstAssignee._id, name: firstAssignee.username, tasks: [] };
             byAssignee[firstAssignee._id].tasks.push(task);
        });
        return Object.values(byAssignee).sort((a,b) => a.name.localeCompare(b.name)); // Sort summary alphabetically
    }, [allocatedTasks]);

    // No delete needed here, use status update from props
     const handleStatusChange = (taskId, newStatus) => {
         updateTaskStatus(taskId, newStatus);
         // Optimistically update local state for immediate feedback
         setAllocatedTasks(prevTasks => prevTasks.map(t => t._id === taskId ? {...t, status: newStatus} : t));
         if(selectedAssigneeData) {
             setSelectedAssigneeData(prev => ({
                 ...prev,
                 tasks: prev.tasks.map(t => t._id === taskId ? {...t, status: newStatus} : t)
             }));
         }
    };


    if (selectedAssigneeData) {
        // Detailed view for a specific assignee
        return (
             <div className="flex-1 flex flex-col overflow-hidden">
                <header className="flex items-center mb-6 flex-shrink-0 p-6 pb-0">
                    <button onClick={() => setIsSidebarOpen(prev => !prev)} className="p-2 mr-4 rounded-full bg-slate-800 hover:bg-slate-700"><MenuAlt1Icon className="w-6 h-6" /></button>
                    <div>
                        <button onClick={() => setSelectedAssigneeData(null)} className="text-sm text-sky-400 hover:underline mb-1">&larr; Back to Allocation Summary</button>
                        <h2 className="text-3xl font-bold">Tasks Allocated to {selectedAssigneeData.name}</h2>
                    </div>
                </header>
                <div className="flex-1 overflow-auto p-6 pt-0">
                    <TableView tasks={selectedAssigneeData.tasks} teamMembers={allTeamMembersMeta} user={user} isTeamLead={true} handleDeleteTask={()=>{/* Maybe disable delete here? */}} onStatusChange={handleStatusChange} />
                </div>
            </div>
        )
    }

    // Summary view
    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <header className="flex items-center mb-6 flex-shrink-0 p-6 pb-0">
                <button onClick={() => setIsSidebarOpen(prev => !prev)} className="p-2 mr-4 rounded-full bg-slate-800 hover:bg-slate-700"><MenuAlt1Icon className="w-6 h-6" /></button>
                <div><h2 className="text-3xl font-bold">My Allocations</h2><p className="text-slate-400">Summary of tasks created or supervised by you, grouped by assignee.</p></div>
            </header>
            <div className="flex-1 overflow-auto p-6 pt-0">
                {isLoading ? <div className="text-center pt-10">Loading Allocations...</div> : (
                    summary.length === 0 ? <div className="text-center pt-10 text-slate-400">You haven't allocated or supervised any tasks yet.</div> :
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {summary.map(item => {
                             const completed = item.tasks.filter(t => t.status === 'Completed').length;
                             const incomplete = item.tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Completed').length;
                             const pending = item.tasks.length - completed; // Includes incomplete
                             return (
                                <div key={item.id || item.name} className="bg-slate-800 p-4 rounded-lg cursor-pointer hover:bg-slate-700/50 transition-colors border border-slate-700" onClick={() => setSelectedAssigneeData(item)}>
                                    <h3 className="font-bold text-lg mb-1 truncate flex items-center"><UserIcon className="w-5 h-5 mr-2 text-slate-400"/> {item.name}</h3>
                                    <p className="text-sm text-slate-400 mb-4">{item.tasks.length} Total Task{item.tasks.length !== 1 && 's'}</p>
                                    <div className="flex justify-between text-sm border-t border-slate-700 pt-3">
                                        <span className="text-green-400">{completed} Done</span>
                                        <span className={incomplete > 0 ? "text-red-400 font-semibold" : "text-amber-400"}>{pending} Pending {incomplete > 0 && `(${incomplete} Overdue)`}</span>
                                    </div>
                                </div>
                             )
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};


// --- KanbanView & TableView Components ---
// KanbanView needs STATUS_STYLES passed or defined globally
const KanbanView = ({ columns, handleOnDragEnd, user, isTeamLead, handleDeleteTask }) => {
    // Check if user has permission to delete a specific task
    const canDeleteTask = (task) => {
        if (!task) return false;
        return isTeamLead || task.createdBy === user.id || (Array.isArray(task.assignees) && task.assignees.includes(user.id));
    };

    return (
        <DragDropContext onDragEnd={handleOnDragEnd}>
             {/* Dynamic grid based on number of columns */}
            <div className={`grid gap-6 h-full min-h-[60vh] grid-cols-1 ${Object.keys(columns).length > 3 ? 'sm:grid-cols-3 lg:grid-cols-5' : 'sm:grid-cols-2 md:grid-cols-3'}`}>
                {Object.entries(columns).map(([columnId, columnTasks]) => (
                    <Droppable droppableId={columnId} key={columnId}>
                        {(provided, snapshot) => (
                            <div ref={provided.innerRef} {...provided.droppableProps} className={`bg-slate-800 rounded-lg p-4 flex flex-col h-full transition-colors ${snapshot.isDraggingOver ? 'bg-slate-700' : ''}`}>
                                <h3 className={`font-bold mb-4 text-lg flex-shrink-0 flex items-center gap-2 ${STATUS_STYLES[columnId]?.text || 'text-slate-300'}`}>
                                     <span className={`w-3 h-3 rounded-full ${STATUS_STYLES[columnId]?.pillBg || 'bg-slate-600'}`}></span>
                                     {columnId} ({columnTasks.length})
                                </h3>
                                <div className="space-y-4 overflow-y-auto flex-1 pr-1 no-scrollbar"> {/* Scrollable column */}
                                    {columnTasks.map((task, index) => {
                                         const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';
                                         const displayStatus = isOverdue ? 'Incomplete' : task.status; // Determine display status
                                        return (
                                            <Draggable key={task._id} draggableId={task._id.toString()} index={index}>
                                                {(provided) => (
                                                    <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className={`bg-slate-900 p-4 rounded-lg shadow-md group border-l-4 ${STATUS_STYLES[displayStatus]?.border || 'border-transparent'}`}>
                                                        <div className="flex justify-between items-start">
                                                            <p className="font-semibold break-words mr-2">{task.title}</p>
                                                            {canDeleteTask(task) && <button onClick={() => handleDeleteTask(task._id)} className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"><TrashIcon className="w-5 h-5"/></button>}
                                                        </div>
                                                        <p className="text-sm text-slate-400 mt-1 break-words">{task.description}</p>
                                                        <div className="flex items-center justify-between mt-4 text-xs text-slate-400">
                                                            <span className={`flex items-center px-2 py-1 rounded-full ${task.priority === 'High' ? 'bg-red-500/20 text-red-300' : task.priority === 'Low' ? 'bg-blue-500/20 text-blue-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                                                                <FlagIcon className="w-3 h-3 mr-1" /> {task.priority}
                                                            </span>
                                                            {task.dueDate && <span className={`flex items-center ${isOverdue ? 'text-red-400 font-semibold' : ''}`}><CalendarIcon className="w-4 h-4 mr-1" /> {new Date(task.dueDate).toLocaleDateString()}</span>}
                                                        </div>
                                                         {task.assignees && task.assignees.length > 0 && (
                                                            <div className="mt-3 flex items-center text-xs text-slate-400">
                                                                <UserIcon className="w-4 h-4 mr-1" /> Assigned: {task.assignees.length}
                                                            </div>
                                                         )}
                                                    </div>
                                                )}
                                            </Draggable>
                                        );
                                    })}
                                    {provided.placeholder}
                                </div>
                            </div>
                        )}
                    </Droppable>
                ))}
            </div>
        </DragDropContext>
    );
};

const TableView = ({ tasks, teamMembers, user, isTeamLead, handleDeleteTask, onStatusChange }) => {
    // Helper to get assignee names from IDs
    const getAssigneeNames = (assigneeIds) => {
        if (!Array.isArray(assigneeIds) || assigneeIds.length === 0) return 'Unassigned';
        return assigneeIds.map(id => {
            const member = Array.isArray(teamMembers) ? teamMembers.find(m => m.userId === id) : null;
            return member ? member.username : 'Unknown';
        }).join(', ');
    };
    // Check if user has delete permission for a task
     const canDeleteTask = (task) => {
        if (!task) return false;
        return isTeamLead || task.createdBy === user.id || (Array.isArray(task.assignees) && task.assignees.includes(user.id));
    };

    return (
        <div className="bg-slate-800 rounded-lg overflow-auto h-full">
            <table className="w-full text-sm text-left min-w-[700px]">
                <thead className="bg-slate-700 sticky top-0 z-10">
                    <tr>
                        <th className="p-3">Title</th>
                        <th className="p-3 w-44">Status</th>
                        <th className="p-3 w-28">Priority</th>
                        <th className="p-3 w-32">Due Date</th>
                        <th className="p-3">Assignees</th>
                        <th className="p-3 w-16 text-center">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                    {tasks.map(task => {
                        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';
                        const displayStatus = isOverdue ? 'Incomplete' : task.status; // Status for display/color
                        const currentStatus = task.status; // Actual status for dropdown value

                        return (
                            <tr key={task._id} className={`hover:bg-slate-700/50 ${isOverdue ? 'bg-red-900/10' : ''}`}>
                                <td className="p-3 font-medium break-words">{task.title}</td>
                                <td className="p-3">
                                     <select
                                         value={currentStatus} // Use actual status for value
                                         onChange={(e) => onStatusChange(task._id, e.target.value)}
                                         className={`p-1 rounded text-xs focus:outline-none focus:ring-1 focus:ring-sky-500 appearance-none w-full border ${STATUS_STYLES[displayStatus]?.border || 'border-slate-600'} ${STATUS_STYLES[displayStatus]?.bg || 'bg-slate-600'} ${STATUS_STYLES[displayStatus]?.text || 'text-white'}`}
                                     >
                                          {/* Provide all selectable statuses */}
                                         <option value="To Do">To Do</option>
                                         <option value="In Progress">In Progress</option>
                                         <option value="Partially Completed">Partially Completed</option>
                                         <option value="Completed">Completed</option>
                                         {/* 'Incomplete' is not a selectable status */}
                                     </select>
                                     {isOverdue && <span className="text-xs text-red-400 block mt-1">Overdue</span>}
                                </td>
                                <td className="p-3">
                                     <span className={`px-2 py-1 rounded-full text-xs inline-flex items-center ${task.priority === 'High' ? 'bg-red-500/20 text-red-300' : task.priority === 'Low' ? 'bg-blue-500/20 text-blue-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                                        <FlagIcon className="w-3 h-3 mr-1"/> {task.priority}
                                    </span>
                                </td>
                                <td className={`p-3 ${isOverdue ? 'text-red-400 font-semibold' : ''}`}>
                                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
                                </td>
                                <td className="p-3 text-slate-400 truncate" title={getAssigneeNames(task.assignees)}>
                                    {getAssigneeNames(task.assignees)}
                                </td>
                                <td className="p-3 text-center">
                                    {canDeleteTask(task) && (
                                        <button onClick={() => handleDeleteTask(task._id)} className="text-slate-500 hover:text-red-400">
                                            <TrashIcon className="w-5 h-5"/>
                                        </button>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            {tasks.length === 0 && <p className="text-center p-8 text-slate-400">No tasks found for the current view/filters.</p>}
        </div>
    );
};


// --- MODAL COMPONENTS ---

const AddOrgModal = ({ onClose, onCreateOrg }) => { /* ... Unchanged ... */ };
const AddTeamModal = ({ onClose, onCreateTeam }) => { /* ... Unchanged ... */ };
const InviteMemberModal = ({ token, onClose, onInvite }) => { /* ... Unchanged ... */ };

// Updated AddTaskModal for self-initiated task supervisor selection
const AddTaskModal = ({ onClose, onAddTask, team, currentUserRole, currentUserId }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('Medium');
    const [dueDate, setDueDate] = useState('');
    const [assignees, setAssignees] = useState([currentUserId]); // Default assign to self
    const [supervisorId, setSupervisorId] = useState(''); // For self-initiated tasks

    const isLead = currentUserRole === 'Lead';
    // Determine if it's potentially self-initiated (only self assigned)
    const isSelfAssignedOnly = useMemo(() => assignees.length === 1 && assignees[0] === currentUserId, [assignees, currentUserId]);

    // Find potential supervisors (Leads in the team, excluding self)
    const teamLeads = useMemo(() => team?.members?.filter(m => m.role === 'Lead' && m.userId !== currentUserId) || [], [team, currentUserId]);

    const handleSubmit = (e) => {
        e.preventDefault();
        // If it's self-assigned AND there are other leads in the team, require supervisor selection
        if (isSelfAssignedOnly && teamLeads.length > 0 && !supervisorId) {
            alert("Please select a supervisor for this self-initiated task.");
            return;
        }
        // If user is not a lead, force assignees to just self
        const finalAssignees = !isLead ? [currentUserId].filter(Boolean) : assignees;
        // Only include supervisorId if it was a self-initiated task requiring one
        const finalSupervisorId = (isSelfAssignedOnly && supervisorId) ? supervisorId : null;

        onAddTask({ title, description, priority, dueDate, assignees: finalAssignees, supervisorId: finalSupervisorId });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 p-8 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar">
                <h2 className="text-2xl font-bold mb-6">Add New Task</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Title */}
                    <div>
                        <label className="block text-slate-400 mb-2 text-sm">Title</label>
                        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-slate-700 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500" required />
                    </div>
                    {/* Description */}
                    <div>
                        <label className="block text-slate-400 mb-2 text-sm">Description</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-slate-700 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500" rows="3" />
                    </div>
                    {/* Priority & Due Date */}
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-slate-400 mb-2 text-sm">Priority</label>
                            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full bg-slate-700 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500">
                                <option>Low</option> <option>Medium</option> <option>High</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-slate-400 mb-2 text-sm">Due Date</label>
                            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full bg-slate-700 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500" />
                        </div>
                    </div>
                    {/* Assignees */}
                     <div>
                        <label className={`block mb-2 text-sm ${isLead ? 'text-slate-400' : 'text-slate-500'}`}>Assign To</label>
                        <select
                            multiple={isLead} // Allow multiple only if Lead
                            value={assignees} // Controlled by state
                            onChange={(e) => {
                                // Only Leads can change selection freely
                                if (isLead) {
                                     setAssignees(Array.from(e.target.selectedOptions, option => option.value));
                                } else {
                                     // Non-leads trying to select shouldn't change anything, keep self assigned
                                     setAssignees([currentUserId].filter(Boolean));
                                }
                            }}
                            className={`w-full p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 h-24 ${isLead ? 'bg-slate-700' : 'bg-slate-600 cursor-not-allowed text-slate-400'}`}
                            // Disable interaction for non-leads visually and functionally
                            disabled={!isLead && team?.members?.length > 1} // Disable only if there are others to potentially select
                        >
                            {/* Always include self as an option */}
                             {currentUserId && (
                                <option key={currentUserId} value={currentUserId}>
                                    Me ({team?.members?.find(m => m.userId === currentUserId)?.username || user?.username})
                                </option>
                            )}
                            {/* Only show other members if user is a lead */}
                            {isLead && Array.isArray(team?.members) && team.members
                                .filter(member => member.userId !== currentUserId) // Exclude self
                                .map(member => <option key={member.userId} value={member.userId}>{member.username}</option>)
                            }
                        </select>
                        {isLead && <p className="text-xs text-slate-500 mt-1">Hold Ctrl/Cmd to select multiple members.</p>}
                        {!isLead && <p className="text-xs text-slate-500 mt-1">As a member, you can only assign tasks to yourself.</p>}
                    </div>

                    {/* Supervisor selection for self-initiated tasks */}
                    {isSelfAssignedOnly && teamLeads.length > 0 && (
                         <div>
                            <label className="block text-slate-400 mb-2 text-sm">Select Supervisor for Record</label>
                            <select value={supervisorId} onChange={e => setSupervisorId(e.target.value)} className="w-full bg-slate-700 p-2 rounded-lg" required>
                                <option value="">-- Choose a Lead --</option>
                                {teamLeads.map(lead => <option key={lead.userId} value={lead.userId}>{lead.username}</option>)}
                            </select>
                             <p className="text-xs text-slate-500 mt-1">This allows your lead to see this task in their "My Allocations" view.</p>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="bg-slate-600 hover:bg-slate-700 px-4 py-2 rounded-lg">Cancel</button>
                        <button type="submit" className="bg-sky-600 hover:bg-sky-700 px-4 py-2 rounded-lg">Add Task</button>
                    </div>
                </form>
            </div>
        </div>
    );
};