import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "../store/userStore";
import { useJWTTokenStore } from "../store/jwtTokenStore";
import { Mail, ArrowRight, Loader2, CheckCircle } from "lucide-react";

export default function Waitlist() {
    const navigate = useNavigate();
    const waitlistRequest = useUserStore(state => state.waitlistRequest);
    const isAuthenticated = useJWTTokenStore(state => state.isAuthenticated);

    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        if (isAuthenticated()) {
            navigate("/dashboard", { replace: true });
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setStatus("loading");
        setErrorMsg("");

        try {
            const isConflict = await waitlistRequest(email);
            if (isConflict) {
                navigate("/login");
            } else {
                setStatus("success");
            }
        } catch (error) {
            setStatus("error");
            setErrorMsg("An unexpected error occurred. Please try again later.");
        }
    };

    return (
        <div className="app-shell flex min-h-screen items-center justify-center p-4">
            <div className="w-full max-w-lg">
                <div className="mb-10 text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[rgba(45,212,191,0.18)] bg-[rgba(45,212,191,0.08)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--accent-primary)]">
                        Early Access
                    </div>
                    <h1 className="mb-4 text-5xl font-bold tracking-tight text-[var(--text-primary)]">Flow</h1>
                    <p className="text-lg text-[var(--text-secondary)]">Join the waitlist for a cleaner, faster way to build automation workflows.</p>
                </div>

                <div className="glass-panel-strong relative overflow-hidden rounded-[32px] p-8">
                    {status === "success" ? (
                        <div className="flex flex-col items-center justify-center text-center py-8">
                            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[rgba(45,212,191,0.16)]">
                                <CheckCircle className="h-8 w-8 text-[var(--accent-primary)]" />
                            </div>
                            <h2 className="mb-2 text-2xl font-bold text-[var(--text-primary)]">You're on the list!</h2>
                            <p className="text-[var(--text-secondary)]">We&apos;ll notify you as soon as a spot opens up.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-[var(--text-tertiary)]" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="field-shell block w-full rounded-2xl py-3 pl-11 pr-4 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] shadow-inner"
                                    placeholder="Enter your email address"
                                />
                            </div>

                            {status === "error" && (
                                <p className="text-center text-sm text-[var(--accent-danger)]">{errorMsg}</p>
                            )}

                            <button
                                type="submit"
                                disabled={status === "loading" || !email}
                                className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,var(--accent-primary),var(--accent-info))] px-4 py-3 font-bold text-slate-950 shadow-[0_18px_40px_rgba(45,212,191,0.22)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {status === "loading" ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Joining...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Join Waitlist</span>
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>
                    )}
                </div>

                <p className="mt-8 text-center text-sm text-[var(--text-tertiary)]">
                    Already have an account?{" "}
                    <button type="button" onClick={() => navigate("/login")} className="font-medium text-[var(--accent-primary)] transition-colors hover:text-[var(--accent-info)]">Log in</button>
                </p>
            </div>
        </div>
    );
}
