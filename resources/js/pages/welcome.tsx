import { Head, Link } from '@inertiajs/react';
import { login, register } from '@/routes';

const products = [
    {
        name: 'APAR',
        description: 'Alat Pemadam Api Ringan',
        icon: '🧯',
    },
    {
        name: 'Hydrant',
        description: 'Peralatan sistem pemadam kebakaran',
        icon: '🚒',
    },
    {
        name: 'Perlengkapan K3',
        description: 'Peralatan keselamatan kerja',
        icon: '🦺',
    },
];

export default function Welcome() {
    return (
        <>
            <Head title="CV Cahaya Indo Proteksi" />

            <div className="min-h-screen bg-white text-slate-800">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
                        <a
                            href="#"
                            className="text-lg font-extrabold text-red-700"
                        >
                            CAHAYA INDO PROTEKSI
                            <span className="mt-1 block text-xs font-normal text-slate-500">
                                Safety Equipment & Services
                            </span>
                        </a>

                        <nav className="hidden items-center gap-7 md:flex">
                            <a href="#beranda" className="hover:text-red-700">
                                Beranda
                            </a>
                            <a href="#produk" className="hover:text-red-700">
                                Produk
                            </a>
                            <a href="#layanan" className="hover:text-red-700">
                                Layanan
                            </a>
                        </nav>

                        <div className="flex gap-3">
                            <Link
                                href={login()}
                                className="rounded-lg px-3 py-2 font-semibold hover:text-red-700"
                            >
                                Masuk
                            </Link>
                            <Link
                                href={register()}
                                className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800"
                            >
                                Daftar
                            </Link>
                        </div>
                    </div>
                </header>

                <main>
                    <section id="beranda" className="bg-slate-950 text-white">
                        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
                            <div>
                                <p className="mb-4 font-semibold tracking-widest text-red-400 uppercase">
                                    Solusi Keselamatan Anda
                                </p>

                                <h1 className="text-4xl leading-tight font-extrabold md:text-6xl">
                                    Peralatan Safety
                                    <span className="block text-red-500">
                                        untuk Perlindungan
                                    </span>
                                    Maksimal
                                </h1>

                                <p className="mt-6 max-w-xl leading-7 text-slate-300">
                                    Temukan berbagai peralatan keselamatan,
                                    kebutuhan pemadam kebakaran, dan layanan
                                    profesional dari CV Cahaya Indo Proteksi.
                                </p>

                                <div className="mt-8 flex flex-wrap gap-4">
                                    <a
                                        href="#produk"
                                        className="rounded-lg bg-red-700 px-6 py-3 font-bold text-white hover:bg-red-800"
                                    >
                                        Lihat Produk
                                    </a>

                                    <a
                                        href="#layanan"
                                        className="rounded-lg border border-white/40 px-6 py-3 font-bold hover:bg-white/10"
                                    >
                                        Lihat Layanan
                                    </a>
                                </div>
                            </div>

                            <div className="flex min-h-64 items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-10">
                                <div className="text-center">
                                    <div className="text-8xl">🧯</div>
                                    <p className="mt-5 text-xl font-bold">
                                        Safety Starts Here
                                    </p>
                                    <p className="mt-2 text-slate-400">
                                        Peralatan tepat, perlindungan maksimal.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section
                        id="produk"
                        className="mx-auto max-w-7xl px-6 py-20"
                    >
                        <div className="text-center">
                            <p className="font-semibold text-red-700">
                                KATALOG KAMI
                            </p>
                            <h2 className="mt-2 text-3xl font-extrabold">
                                Produk Keselamatan
                            </h2>
                            <p className="mt-3 text-slate-500">
                                Pilihan kebutuhan keselamatan untuk bisnis Anda.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-6 md:grid-cols-3">
                            {products.map((product) => (
                                <article
                                    key={product.name}
                                    className="rounded-2xl border border-slate-200 p-7 transition hover:-translate-y-1 hover:border-red-300 hover:shadow-lg"
                                >
                                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-5xl">
                                        {product.icon}
                                    </div>

                                    <h3 className="mt-5 text-xl font-bold">
                                        {product.name}
                                    </h3>

                                    <p className="mt-2 leading-6 text-slate-500">
                                        {product.description}
                                    </p>

                                    <a
                                        href="#layanan"
                                        className="mt-5 inline-block font-semibold text-red-700 hover:text-red-900"
                                    >
                                        Informasi selengkapnya →
                                    </a>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section id="layanan" className="bg-red-50 px-6 py-16">
                        <div className="mx-auto max-w-7xl text-center">
                            <p className="font-semibold text-red-700">
                                LAYANAN KAMI
                            </p>
                            <h2 className="mt-2 text-3xl font-extrabold">
                                Layanan Profesional
                            </h2>

                            <div className="mt-8 grid gap-6 text-left md:grid-cols-2">
                                <div className="rounded-2xl bg-white p-7 shadow-sm">
                                    <h3 className="text-xl font-bold">
                                        Refill APAR
                                    </h3>
                                    <p className="mt-3 leading-7 text-slate-600">
                                        Layanan pengisian ulang APAR untuk
                                        mendukung kesiapan peralatan pemadam
                                        kebakaran.
                                    </p>
                                </div>

                                <div className="rounded-2xl bg-white p-7 shadow-sm">
                                    <h3 className="text-xl font-bold">
                                        Pemasangan SMO
                                    </h3>
                                    <p className="mt-3 leading-7 text-slate-600">
                                        Informasi layanan pemasangan SMO sesuai
                                        kebutuhan pelanggan dan perusahaan.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="bg-slate-950 px-6 py-8 text-center text-sm text-slate-400">
                    © {new Date().getFullYear()} CV Cahaya Indo Proteksi.
                    Seluruh hak cipta dilindungi.
                </footer>
            </div>
        </>
    );
}
