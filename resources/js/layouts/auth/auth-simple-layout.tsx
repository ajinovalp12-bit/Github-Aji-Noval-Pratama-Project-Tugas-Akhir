import { Link } from '@inertiajs/react';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-slate-50 px-5 py-10">
            <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-red-100/70 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -left-32 size-96 rounded-full bg-red-100/60 blur-3xl" />

            <div className="relative w-full max-w-md">
                <div className="mb-8 text-center">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <img
                            src="/images/logo-cahaya-indo-proteksi.png"
                            alt="Logo CV Cahaya Indo Proteksi"
                            className="h-24 w-auto object-contain"
                        />
                    </Link>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-9">
                    <div className="mb-7 text-center">
                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                            {title}
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            {description}
                        </p>
                    </div>

                    {children}
                </div>

                <div className="mt-7 text-center">
                    <p className="text-xs text-slate-400">
                        © {new Date().getFullYear()} CV Cahaya Indo Proteksi.
                        Seluruh hak cipta dilindungi.
                    </p>

                    <Link
                        href="/"
                        className="mt-3 inline-block text-xs font-semibold text-red-600 transition hover:text-red-700"
                    >
                        Kembali ke Beranda
                    </Link>
                </div>
            </div>
        </div>
    );
}
