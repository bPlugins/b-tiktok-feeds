import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// The free variant: no plan flag and no Pro ad panel in this bundle.
import Welcome from '../../../../bpl-tools/Admin/Welcome/Free';
import Demos from './Demos';
import Pro from './Pro';

import Layout from './Layout';
import { demoInfo, welcomeInfo } from '../utils/data';

const App = (props) => {
    const { adminUrl } = props;

    return <Router>
        <Routes>
            <Route path='/' element={<Layout {...props} />}>
                <Route index element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />
                <Route path='welcome' element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />
                <Route path='demos' element={<Demos {...props} demoInfo={demoInfo()} />} />
                <Route path='pricing' element={<Pro {...props} />} />

                <Route path='*' element={<Navigate to='/welcome' replace />} />
            </Route>
        </Routes>
    </Router>;
};
export default App;
