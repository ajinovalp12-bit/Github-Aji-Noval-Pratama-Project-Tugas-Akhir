import CustomerLayout from '@/layouts/customer_layout';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    CheckCircle2,
    Flame,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    Target,
    Users,
    Wrench,
    Package,
} from 'lucide-react';

interface Perusahaan {
    nama_perusahaan: string;
    alamat: string | null;
    nomor_telepon: string | null;
    email: string | null;
    deskripsi: string | null;
}

interface Props {
    perusahaan: Perusahaan;
}

export default function Tentang({ perusahaan }: Props) {
    const keunggulan = [
        {
            icon: ShieldCheck,
            judul: 'Fokus pada Keselamatan',
            deskripsi:
                'Mendukung kebutuhan perlindungan melalui perlengkapan dan layanan keselamatan kebakaran.',
        },
        {
            icon: Award,
            judul: 'Produk dan Layanan',
            deskripsi:
                'Menyediakan berbagai kebutuhan APAR, hydrant, perlengkapan K3, serta layanan proteksi kebakaran.',
        },
        {
            icon: Users,
            judul: 'Mengutamakan Pelanggan',
            deskripsi:
                'Memberikan informasi produk dan layanan yang jelas untuk membantu pelanggan menentukan kebutuhan.',
        },
    ];

    const layanan = [
        {
            icon: Flame,
            judul: 'Alat Pemadam Api Ringan',
            deskripsi:
                'Berbagai pilihan APAR untuk kebutuhan perlindungan kebakaran.',
        },
        {
            icon: ShieldCheck,
            judul: 'Perlengkapan Hydrant',
            deskripsi: 'Perlengkapan pendukung sistem proteksi kebakaran.',
        },
        {
            icon: Package,
            judul: 'Perlengkapan K3',
            deskripsi: 'Berbagai kebutuhan keselamatan dan kesehatan kerja.',
        },
        {
            icon: Wrench,
            judul: 'Refill APAR',
            deskripsi: 'Layanan pengisian ulang tabung APAR.',
        },
        {
            icon: Target,
            judul: 'Pemasangan SMO',
            deskripsi: 'Layanan pemasangan perlengkapan sistem keselamatan.',
        },
        {
            icon: CheckCircle2,
            judul: 'Kebutuhan Proteksi',
            deskripsi:
                'Dukungan kebutuhan produk dan layanan keselamatan kebakaran.',
        },
    ];

    return (
        <CustomerLayout>
            <Head title="Tentang Kami" />

            <div className="min-h-screen bg-slate-50">
                {/* HERO */}
                <section className="relative overflow-hidden bg-slate-950">
                    <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-red-600/20 blur-3xl" />
                    <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-red-600/10 blur-3xl" />

                    <div className="relative mx-auto grid w-full max-w-7xl min-w-0 grid-cols-1 items-center gap-10 px-5 py-16 sm:px-8 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 lg:px-10 lg:py-24">
                        <div className="relative z-10 min-w-0">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300">
                                <ShieldCheck size={17} />
                                Mengenal Perusahaan Kami
                            </div>

                            <h1 className="max-w-2xl text-4xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                                Mengenal Lebih Dekat{' '}
                                <span className="text-red-500">
                                    {perusahaan.nama_perusahaan}
                                </span>
                            </h1>

                            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
                                {perusahaan.deskripsi ||
                                    'Menyediakan perlengkapan keselamatan dan layanan proteksi kebakaran untuk mendukung kebutuhan perlindungan pelanggan.'}
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <Link
                                    href="/produk"
                                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-red-950/30 transition hover:-translate-y-0.5 hover:bg-red-700"
                                >
                                    Lihat Produk
                                    <ArrowRight size={18} />
                                </Link>

                                <Link
                                    href="/jasa"
                                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
                                >
                                    Lihat Layanan Jasa
                                </Link>
                            </div>
                        </div>

                        <div className="relative mx-auto w-full max-w-xl min-w-0">
                            <div className="absolute -inset-4 rounded-[2rem] bg-red-600/20 blur-2xl" />

                            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 p-2 shadow-2xl">
                                <img
                                    src="/images/kegiatan-inspeksi-apar.png"
                                    alt="Perlengkapan keselamatan dan proteksi kebakaran"
                                    className="aspect-[5/4] w-full rounded-[1.5rem] object-cover"
                                />

                                <div className="absolute right-6 bottom-6 left-6 rounded-2xl border border-white/10 bg-slate-950/90 p-4 shadow-xl backdrop-blur-md sm:right-8 sm:bottom-8 sm:left-8">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-600">
                                            <Flame className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-white">
                                                Proteksi dan Keselamatan
                                            </p>
                                            <p className="mt-1 text-xs leading-5 text-slate-300 sm:text-sm">
                                                Mendukung kebutuhan perlindungan
                                                dari risiko kebakaran.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* PROFIL */}
                <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
                    <div className="grid items-center gap-12 lg:grid-cols-2">
                        <div>
                            <span className="text-sm font-bold tracking-[0.2em] text-red-600 uppercase">
                                Profil Perusahaan
                            </span>

                            <h2 className="mt-3 text-3xl leading-tight font-extrabold text-slate-900 sm:text-4xl">
                                Mengenal Lebih Dekat Bidang Usaha Kami
                            </h2>

                            <div className="mt-6 h-1.5 w-20 rounded-full bg-red-600" />

                            <p className="mt-6 text-base leading-8 text-slate-600">
                                {perusahaan.deskripsi ||
                                    `${perusahaan.nama_perusahaan} merupakan perusahaan yang menyediakan produk dan layanan di bidang keselamatan serta perlindungan kebakaran.`}
                            </p>

                            <p className="mt-4 text-base leading-8 text-slate-600">
                                Melalui berbagai pilihan produk dan layanan,
                                perusahaan berupaya mendukung kebutuhan
                                perlindungan kebakaran serta keselamatan kerja
                                bagi pelanggan.
                            </p>

                            <Link
                                href="/produk"
                                className="mt-7 inline-flex items-center gap-2 font-bold text-red-600 transition hover:gap-3"
                            >
                                Jelajahi Produk Kami
                                <ArrowRight size={18} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
                                <ShieldCheck className="h-9 w-9 text-red-500" />
                                <h3 className="mt-5 text-lg font-bold sm:text-xl">
                                    Keselamatan
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-400">
                                    Mendukung kebutuhan perlindungan dan
                                    keamanan.
                                </p>
                            </div>

                            <div className="mt-8 rounded-3xl bg-red-600 p-6 text-white sm:p-8">
                                <Package className="h-9 w-9" />
                                <h3 className="mt-5 text-lg font-bold sm:text-xl">
                                    Produk
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-red-100">
                                    Berbagai perlengkapan keselamatan kebakaran.
                                </p>
                            </div>

                            <div className="-mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                                <Wrench className="h-9 w-9 text-red-600" />
                                <h3 className="mt-5 text-lg font-bold text-slate-900 sm:text-xl">
                                    Layanan
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    Layanan yang berkaitan dengan proteksi
                                    kebakaran.
                                </p>
                            </div>

                            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                                <Users className="h-9 w-9 text-red-600" />
                                <h3 className="mt-5 text-lg font-bold text-slate-900 sm:text-xl">
                                    Pelanggan
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    Mempermudah pelanggan memperoleh informasi
                                    kebutuhan.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* KEUNGGULAN */}
                <section className="border-y border-slate-200 bg-white">
                    <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
                        <div className="mx-auto max-w-2xl text-center">
                            <span className="text-sm font-bold tracking-[0.2em] text-red-600 uppercase">
                                Nilai Perusahaan
                            </span>
                            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                                Hal yang Menjadi Fokus Kami
                            </h2>
                            <p className="mt-4 leading-7 text-slate-600">
                                Kami berupaya mendukung kebutuhan pelanggan
                                melalui produk dan layanan yang berkaitan dengan
                                keselamatan.
                            </p>
                        </div>

                        <div className="mt-12 grid gap-6 md:grid-cols-3">
                            {keunggulan.map((item, index) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.judul}
                                        className="group rounded-3xl border border-slate-200 bg-slate-50 p-7 transition duration-300 hover:-translate-y-2 hover:border-red-200 hover:bg-white hover:shadow-xl sm:p-8"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 transition group-hover:bg-red-600 group-hover:text-white">
                                                <Icon size={27} />
                                            </div>
                                            <span className="text-4xl font-black text-slate-200">
                                                0{index + 1}
                                            </span>
                                        </div>

                                        <h3 className="mt-7 text-xl font-bold text-slate-900">
                                            {item.judul}
                                        </h3>

                                        <p className="mt-3 leading-7 text-slate-600">
                                            {item.deskripsi}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* PRODUK DAN LAYANAN */}
                <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div className="max-w-2xl">
                            <span className="text-sm font-bold tracking-[0.2em] text-red-600 uppercase">
                                Bidang Produk dan Jasa
                            </span>
                            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                                Kebutuhan Keselamatan dan Proteksi Kebakaran
                            </h2>
                            <p className="mt-4 leading-7 text-slate-600">
                                Berbagai produk dan layanan yang tersedia untuk
                                mendukung kebutuhan keselamatan pelanggan.
                            </p>
                        </div>

                        <Link
                            href="/produk"
                            className="inline-flex shrink-0 items-center gap-2 font-bold text-red-600 transition hover:gap-3"
                        >
                            Lihat Katalog
                            <ArrowRight size={18} />
                        </Link>
                    </div>

                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {layanan.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.judul}
                                    className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"
                                >
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 transition group-hover:bg-red-600 group-hover:text-white">
                                        <Icon size={24} />
                                    </div>

                                    <div>
                                        <h3 className="font-bold text-slate-900">
                                            {item.judul}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                            {item.deskripsi}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* KOMITMEN */}
                <section className="overflow-hidden bg-slate-950">
                    <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:px-10 lg:py-20">
                        <div>
                            <span className="text-sm font-bold tracking-[0.2em] text-red-400 uppercase">
                                Komitmen Kami
                            </span>
                            <h2 className="mt-3 text-3xl leading-tight font-extrabold text-white sm:text-4xl">
                                Mendukung Lingkungan yang Lebih Aman
                            </h2>
                            <p className="mt-6 leading-8 text-slate-300">
                                Kesiapan perlengkapan keselamatan merupakan
                                salah satu bagian penting dalam upaya
                                perlindungan. Karena itu, kami berupaya
                                menyediakan produk dan layanan yang berkaitan
                                dengan kebutuhan proteksi kebakaran dan
                                keselamatan kerja.
                            </p>
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-7 sm:p-9">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-600">
                                <ShieldCheck className="h-8 w-8 text-white" />
                            </div>

                            <h3 className="mt-6 text-2xl font-bold text-white">
                                Keselamatan sebagai Prioritas
                            </h3>

                            <p className="mt-3 leading-7 text-slate-400">
                                Menyediakan informasi, produk, dan layanan yang
                                membantu pelanggan memenuhi kebutuhan
                                keselamatan dan perlindungan kebakaran.
                            </p>

                            <div className="mt-6 flex flex-wrap gap-2">
                                {['APAR', 'Hydrant', 'K3', 'Refill APAR'].map(
                                    (item) => (
                                        <span
                                            key={item}
                                            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300"
                                        >
                                            {item}
                                        </span>
                                    ),
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* KONTAK */}
                <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
                    <div className="overflow-hidden rounded-3xl bg-red-600 shadow-xl shadow-red-950/10">
                        <div className="grid gap-10 p-7 sm:p-10 lg:grid-cols-2 lg:items-center lg:p-12">
                            <div>
                                <span className="text-sm font-bold tracking-[0.2em] text-red-100 uppercase">
                                    Hubungi Kami
                                </span>
                                <h2 className="mt-3 text-3xl leading-tight font-extrabold text-white sm:text-4xl">
                                    Kami Siap Membantu Kebutuhan Anda
                                </h2>
                                <p className="mt-5 max-w-lg leading-7 text-red-100">
                                    Hubungi perusahaan melalui informasi kontak
                                    yang tersedia atau jelajahi katalog produk
                                    dan layanan kami.
                                </p>

                                <Link
                                    href="/produk"
                                    className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-red-600 shadow-lg transition hover:-translate-y-0.5 hover:bg-red-50"
                                >
                                    Jelajahi Produk
                                    <ArrowRight size={18} />
                                </Link>
                            </div>

                            <div className="grid gap-4">
                                {perusahaan.alamat && (
                                    <div className="flex gap-4 rounded-2xl border border-white/20 bg-white/10 p-5">
                                        <MapPin className="mt-1 shrink-0 text-white" />
                                        <div>
                                            <p className="font-bold text-white">
                                                Alamat
                                            </p>
                                            <p className="mt-1 text-sm leading-6 text-red-100">
                                                {perusahaan.alamat}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {perusahaan.nomor_telepon && (
                                    <div className="flex gap-4 rounded-2xl border border-white/20 bg-white/10 p-5">
                                        <Phone className="mt-1 shrink-0 text-white" />
                                        <div>
                                            <p className="font-bold text-white">
                                                Telepon
                                            </p>
                                            <p className="mt-1 text-sm text-red-100">
                                                {perusahaan.nomor_telepon}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {perusahaan.email && (
                                    <div className="flex gap-4 rounded-2xl border border-white/20 bg-white/10 p-5">
                                        <Mail className="mt-1 shrink-0 text-white" />
                                        <div>
                                            <p className="font-bold text-white">
                                                Email
                                            </p>
                                            <p className="mt-1 text-sm break-all text-red-100">
                                                {perusahaan.email}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {!perusahaan.alamat &&
                                    !perusahaan.nomor_telepon &&
                                    !perusahaan.email && (
                                        <p className="rounded-2xl border border-white/20 bg-white/10 p-5 text-sm leading-7 text-white">
                                            Informasi kontak perusahaan belum
                                            tersedia.
                                        </p>
                                    )}
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </CustomerLayout>
    );
}
