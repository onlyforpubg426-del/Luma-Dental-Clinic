import {createRoot} from 'react-dom/client'
import CountUp from '../src/components/react-bits/CountUp'
createRoot(document.getElementById('example')).render(<CountUp to={30} duration={0.2}/>)
