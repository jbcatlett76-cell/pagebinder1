import { BookOpen, BrainCircuit, LayoutDashboard, LogOut, Paintbrush, Settings, Sparkles, UserRound } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Logo from './Logo';
export default function Shell(){const {user,logout}=useApp();return <div className="app-shell">
 <aside className="app-sidebar"><Logo/><nav>
  <NavLink to="/dashboard"><LayoutDashboard/>Dashboard</NavLink><NavLink to="/writer"><BookOpen/>Writer</NavLink><NavLink to="/ai"><BrainCircuit/>AI Studio</NavLink><NavLink to="/coloring"><Paintbrush/>Coloring Studio</NavLink><NavLink to="/formatter"><Sparkles/>Formatter <em>Free</em></NavLink>
 </nav><div className="side-bottom"><NavLink to="/account"><Settings/>Account</NavLink>{user?.isOwner&&<NavLink to="/admin"><UserRound/>Owner Console</NavLink>}<button onClick={logout}><LogOut/>Sign out</button></div></aside>
 <main className="app-content"><Outlet/></main></div>}
