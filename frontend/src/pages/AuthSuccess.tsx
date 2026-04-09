import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useJWTTokenStore } from '../store/jwtTokenStore';
import { useUserStore } from '../store/userStore';

export default function AuthSuccess() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const storeTokenInLS = useJWTTokenStore((state) => state.storeTokenInLS);
    const getUser = useUserStore((state) => state.getUser);

    useEffect(() => {
        // 1. Grab the token from the URL
        const token = searchParams.get('token');

        if (token) {
            // 2. Save it to Zustand / LocalStorage
            storeTokenInLS(token);

            // 3. Fetch the user's profile immediately so the app has their data
            getUser()
                .then(() => {
                    // 4. Send them to the dashboard
                    navigate('/dashboard'); 
                })
                .catch((err: any) => {
                    console.error("Failed to load user profile after login", err);
                    navigate('/login');
                });
        } else {
            // No token found, send back to login
            navigate('/login');
        }
    }, [searchParams, navigate, storeTokenInLS, getUser]);

    return (
        <div className="app-shell flex min-h-screen w-full items-center justify-center px-4 text-[var(--text-primary)]">
            <div className="glass-panel-strong flex flex-col items-center space-y-4 rounded-[32px] px-10 py-12 text-center">
                <div className="h-12 w-12 rounded-full border-4 border-[var(--accent-primary)] border-t-transparent animate-spin"></div>
                <p className="text-xl font-semibold">Authenticating your workspace…</p>
                <p className="text-sm text-[var(--text-secondary)]">We&apos;re loading your profile and routing you to the editor.</p>
            </div>
        </div>
    );
}
