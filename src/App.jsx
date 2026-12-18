import { Routes, Route, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Companies from './pages/Companies';
import Applications from './pages/Applications';
import Internships from './pages/Internships';
import Search from './pages/Search';
import AtsChecker from './pages/AtsChecker';
import Interviews from './pages/Interviews';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider, AuthContext } from './context/AuthContext';

const PrivateRoute = ({ children, pageTitle = 'Feature' }) => {
  const { token, loading } = useContext(AuthContext);
  if (loading) return null;
  return token ? <Layout>{children}</Layout> : <Landing initialLockTitle={pageTitle} />;
};

function AppRoutes() {
  const { token, loading } = useContext(AuthContext);
  if (loading) return null;

  return <Routes>
    <Route path="/login" element={token ? <Layout><Dashboard /></Layout> : <Landing showAuthModal />} />
    <Route path="/landing" element={<Landing />} />
    <Route path="/" element={token ? <Layout><Dashboard /></Layout> : <Landing />} />
    <Route path="/dashboard" element={token ? <Layout><Dashboard /></Layout> : <Landing />} />
    <Route path="/students" element={<PrivateRoute pageTitle="Student Directory"><Students /></PrivateRoute>} />
    <Route path="/companies" element={<PrivateRoute pageTitle="Visiting Companies"><Companies /></PrivateRoute>} />
    <Route path="/applications" element={<PrivateRoute pageTitle="Applications"><Applications /></PrivateRoute>} />
    <Route path="/internships" element={<PrivateRoute pageTitle="Active Internships"><Internships /></PrivateRoute>} />
    <Route path="/search" element={<PrivateRoute pageTitle="Search Aggregator"><Search /></PrivateRoute>} />
    <Route path="/ats-checker" element={<PrivateRoute pageTitle="AI ATS Checker"><AtsChecker /></PrivateRoute>} />
    <Route path="/interviews" element={<PrivateRoute pageTitle="Interview Rounds"><Interviews /></PrivateRoute>} />
    <Route path="/reports" element={<PrivateRoute pageTitle="Analytics & Reports"><Reports /></PrivateRoute>} />
    <Route path="/settings" element={<PrivateRoute pageTitle="Account Settings"><Settings /></PrivateRoute>} />
    <Route path="*" element={<Landing />} />
  </Routes>;
}

function App() {
  return <ErrorBoundary><AuthProvider><div className="w-full h-full min-h-screen bg-[#121212]"><ErrorBoundary><AppRoutes /></ErrorBoundary></div></AuthProvider></ErrorBoundary>;
}

export default App;
