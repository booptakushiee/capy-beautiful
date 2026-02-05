import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import CapyPage from './pages/capypage/CapyPage';
import CapyStatus from './pages/capystatus/CapyStatus';
import CapySelector from './pages/capyselector/CapySelector';


function App() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <Routes>
        {/*When path is empty (root), show Home*/}
        <Route path="/" element={<CapyPage />} />
        <Route path="/capy" element={<CapyStatus />} />
        <Route path="/select" element={<CapySelector />} />
        </Routes>
    </div>
  )
}

export default App;
