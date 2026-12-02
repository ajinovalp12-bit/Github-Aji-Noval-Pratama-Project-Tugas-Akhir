import { Link, router, usePage } from '@inertiajs/react';
import {
    UserRound,
    ShoppingCart,
    LogOut,
    ChevronDown,
    ClipboardList,
    Menu,
    X,
    Home,
    Package,
    Wrench,
    Info,
} from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface AuthUser {
    name: string;
    email: string;
}

interface PageProps {
    auth?: {
        user?: AuthUser | null;
    };
}

export default function CustomerLayout({ children }: Props) {
    const { auth } = usePage().props as PageProps;
    const user = auth?.user;

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        router.post('/logout');
    };

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
    };

    const navigation = [
        { label: 'Beranda', href: '/', icon: Home },
        { label: 'Produk', href: '/produk', icon: Package },
        { label: 'Layanan Jasa', href: '/jasa', icon: Wrench },
        { label: 'Keranjang', href: '/keranjang', icon: ShoppingCart },
        {
            label: 'Pesanan Saya',
            href: '/riwayat-pesanan',
            icon: ClipboardList,
        },
        { label: 'Tentang Kami', href: '/tentang', icon: Info },
    ];

    return (
        <div className="min-h-screen bg-white text-gray-800">
            {/* NAVBAR */}
            <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur print:hidden">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
                    {/* LOGO */}
                    <Link
                        href="/"
                        onClick={closeMobileMenu}
                        className="flex shrink-0 items-center"
                    >
                        <img
                            src="/images/logo-cahaya-indo-proteksi.png"
                            alt="CV Cahaya Indo Proteksi"
                            className="h-[68px] w-[210px] object-cover"
                        />
                    </Link>

                    {/* NAVIGASI DESKTOP */}
                    <nav className="hidden items-center gap-6 lg:flex">
                        {navigation.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="text-sm font-medium text-gray-700 transition hover:text-red-600"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    {/* BAGIAN KANAN */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        {user ? (
                            <details className="relative">
                                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-2 py-2 transition hover:bg-gray-100 [&::-webkit-details-marker]:hidden">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                                        <UserRound size={21} />
                                    </div>

                                    <div className="hidden text-left sm:block">
                                        <p className="max-w-32 truncate text-sm font-semibold text-gray-900">
                                            {user.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Akun Saya
                                        </p>
                                    </div>

                                    <ChevronDown
                                        size={17}
                                        className="text-gray-500"
                                    />
                                </summary>

                                <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
                                    <div className="border-b border-gray-100 px-4 py-4">
                                        <p className="truncate text-sm font-semibold text-gray-900">
                                            {user.name}
                                        </p>
                                        <p className="truncate text-xs text-gray-500">
                                            {user.email}
                                        </p>
                                    </div>

                                    <div className="p-2">
                                        <Link
                                            href="/profil"
                                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100 hover:text-red-600"
                                        >
                                            <UserRound size={18} />
                                            Profil Saya
                                        </Link>

                                        <Link
                                            href="/keranjang"
                                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100 hover:text-red-600"
                                        >
                                            <ShoppingCart size={18} />
                                            Keranjang Belanja
                                        </Link>

                                        <Link
                                            href="/riwayat-pesanan"
                                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100 hover:text-red-600"
                                        >
                                            <ClipboardList size={18} />
                                            Pesanan Saya
                                        </Link>

                                        <div className="my-2 border-t border-gray-100" />

                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                                        >
                                            <LogOut size={18} />
                                            Keluar
                                        </button>
                                    </div>
                                </div>
                            </details>
                        ) : (
                            <Link
                                href="/login"
                                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                Masuk
                            </Link>
                        )}

                        {/* TOMBOL MENU MOBILE */}
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            aria-label={
                                mobileMenuOpen
                                    ? 'Tutup menu navigasi'
                                    : 'Buka menu navigasi'
                            }
                            aria-expanded={mobileMenuOpen}
                            className="flex size-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 transition hover:bg-gray-100 lg:hidden"
                        >
                            {mobileMenuOpen ? (
                                <X size={22} />
                            ) : (
                                <Menu size={22} />
                            )}
                        </button>
                    </div>
                </div>

                {/* MENU MOBILE */}
                {mobileMenuOpen && (
                    <nav className="border-t border-gray-100 bg-white px-5 py-4 shadow-lg lg:hidden">
                        <div className="mx-auto flex max-w-7xl flex-col gap-1">
                            {navigation.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeMobileMenu}
                                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-red-50 hover:text-red-600"
                                    >
                                        <Icon size={19} />
                                        {item.label}
                                    </Link>
                                );
                            })}

                            {user && (
                                <>
                                    <div className="my-2 border-t border-gray-100" />

                                    <Link
                                        href="/profil"
                                        onClick={closeMobileMenu}
                                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-red-50 hover:text-red-600"
                                    >
                                        <UserRound size={19} />
                                        Profil Saya
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                                    >
                                        <LogOut size={19} />
                                        Keluar
                                    </button>
                                </>
                            )}
                        </div>
                    </nav>
                )}
            </header>

            {/* KONTEN HALAMAN */}
            <main>{children}</main>

            {/* FOOTER */}
            <footer className="bg-gray-950 text-white print:hidden">
                <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-2 lg:px-8">
                    <div>
                        <div className="mb-4 flex items-center gap-3">
                            <img
                                src="/images/logo-cahaya-indo-proteksi.png"
                                alt="CV Cahaya Indo Proteksi"
                                className="h-16 w-auto object-contain"
                            />
                        </div>

                        <p className="max-w-md text-sm leading-7 text-gray-400">
                            Solusi kebutuhan perlengkapan keselamatan, proteksi
                            kebakaran, dan layanan jasa profesional.
                        </p>
                    </div>

                    <div>
                        <h3 className="mb-4 font-semibold">Navigasi</h3>

                        <div className="flex flex-col gap-3 text-sm text-gray-400">
                            <Link
                                href="/"
                                className="transition hover:text-white"
                            >
                                Beranda
                            </Link>
                            <Link
                                href="/produk"
                                className="transition hover:text-white"
                            >
                                Produk
                            </Link>
                            <Link
                                href="/jasa"
                                className="transition hover:text-white"
                            >
                                Layanan Jasa
                            </Link>
                            <Link
                                href="/tentang"
                                className="transition hover:text-white"
                            >
                                Tentang Kami
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-800 px-5 py-5 text-center text-xs text-gray-500">
                    © {new Date().getFullYear()} CV Cahaya Indo Proteksi.
                    Seluruh hak cipta dilindungi.
                </div>
            </footer>
        </div>
    );
}
