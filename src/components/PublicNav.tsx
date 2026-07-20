import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo';
export default function PublicNav(){const [open,setOpen]=useState(false);return <header className="public-nav"><div className="nav-wrap"><Logo/><button className="menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button><nav className={open?'open':''}><NavLink to="/features">Features</NavLink><NavLink to="/pricing">Pricing</NavLink><NavLink to="/formatter">Free Formatter</NavLink><NavLink to="/help">Help</NavLink><Link className="text-button" to="/login">Sign in</Link><Link className="button small" to="/login?mode=register">Start writing</Link></nav></div></header>}
