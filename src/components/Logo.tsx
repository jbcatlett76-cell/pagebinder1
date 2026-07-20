import { Link } from 'react-router-dom';
export default function Logo({compact=false}:{compact?:boolean}){return <Link to="/" className="logo"><img src="/logo.svg"/><span><b>PageBinder</b>{!compact&&<small>Write. Format. Publish.</small>}</span></Link>}
