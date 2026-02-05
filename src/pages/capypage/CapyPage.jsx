import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';

function CapyPage() {
    return (
        <div>
            <img src={logo} alt="CapyBeautiful Logo" style={{ maxWidth: '400px', marginBottom: '20px' }} />
        
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
                <Link to="/capy">
                    <button className="button">Status</button>
                </Link>

                <Link to="/select">
                    <button className="button">Capy-Selector</button>
                </Link>
            </div>
        </div>
        
    )
}

export default CapyPage;