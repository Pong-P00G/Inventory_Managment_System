import React, { Suspense, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from './store/slices/authSlice';
import ToastContainer from './components/common/Toast';
import AppRoutes from './routes/AppRoutes';



const RouteFallback = () => (
    <div className="flex min-h-[40vh] items-center justify-center">
        <div className="relative">
            <div className="h-12 w-12 rounded-full border-b-2 border-indigo-600 animate-spin" />
            <div
                className="absolute left-0 top-0 h-12 w-12 rounded-full border-t-2 border-cyan-500 animate-spin"
                style={{ animationDirection: 'reverse' }}
            />
        </div>
    </div>
);

function App() {
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);

    useEffect(() => {
        if (token) {
            dispatch(loadUser());
        }
    }, [dispatch, token]);

    return (
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <ToastContainer />
            <Suspense fallback={<RouteFallback />}>
                <AppRoutes />
            </Suspense>
        </Router>
    );
}

export default App;
