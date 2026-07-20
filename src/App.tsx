import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicNav from './components/PublicNav';
import Shell from './components/Shell';
import { useApp } from './context/AppContext';
const Home=lazy(()=>import('./pages/Home'));const Features=lazy(()=>import('./pages/Features'));const Pricing=lazy(()=>import('./pages/Pricing'));const Login=lazy(()=>import('./pages/Login'));const Dashboard=lazy(()=>import('./pages/Dashboard'));const Writer=lazy(()=>import('./pages/Writer'));const AIStudio=lazy(()=>import('./pages/AIStudio'));const ColoringStudio=lazy(()=>import('./pages/ColoringStudio'));const Formatter=lazy(()=>import('./pages/Formatter'));const Admin=lazy(()=>import('./pages/Admin'));const Account=lazy(()=>import('./pages/Account'));const Help=lazy(()=>import('./pages/Help'));
const Public=({children}:{children:React.ReactNode})=><><PublicNav/>{children}</>;
const Loading=()=> <div style={{minHeight:'60vh',display:'grid',placeItems:'center',color:'#3e665a',fontWeight:700}}>Opening PageBinder…</div>;
export default function App(){const {user,demo}=useApp();const guard=(node:React.ReactNode)=>user||demo?node:<Navigate to="/login" replace/>;return <Suspense fallback={<Loading/>}><Routes>
 <Route path="/" element={<Public><Home/></Public>}/><Route path="/features" element={<Public><Features/></Public>}/><Route path="/pricing" element={<Public><Pricing/></Public>}/><Route path="/login" element={<Public><Login/></Public>}/><Route path="/help" element={<Public><Help/></Public>}/>
 <Route path="/formatter" element={<Formatter/>}/>
 <Route element={guard(<Shell/>)}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/writer" element={<Writer/>}/><Route path="/ai" element={<AIStudio/>}/><Route path="/coloring" element={<ColoringStudio/>}/><Route path="/account" element={<Account/>}/><Route path="/admin" element={<Admin/>}/></Route>
 <Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes></Suspense>}
