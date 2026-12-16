import CustomerLayout from '@/layouts/customer_layout';
import { Head, Link } from '@inertiajs/react';
import {
    ShieldCheck,
    Flame,
    Wrench,
    ArrowRight,
    Package,
    Phone,
    Mail,
    MapPin,
    Truck,
    Award,
    Droplets,
    RefreshCw,
    ClipboardCheck,
    Sparkles,
    type LucideIcon,
} from 'lucide-react';

interface Perusahaan {
    nama_perusahaan: string;
    alamat: string | null;
    nomor_telepon: string | null;
    email: string | null;
    deskripsi: string | null;
}

interface Produk {
    id_produk: number;
    nama_produk: string;
    kode_produk: string;
    deskripsi: string | null;
    harga: number | string;
    stok: number;
    gambar_url: string | null;
    nama_kategori: string | null;
}

interface Jasa {
    id_jasa: number;
    nama_jasa: string;
    deskripsi: string | null;
    harga: number | string;
    satuan: string | null;
    gambar_url: string | null;
}

interface Props {
    perusahaan: Perusahaan;
    produk: Produk[];
    jasa: Jasa[];
}

const rupiah = (nilai: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(nilai));

function ProductArtwork({ nama }: { nama: string }) {
    const namaProduk = nama.toLowerCase();

    const Icon: LucideIcon = namaProduk.includes('hydrant')
        ? Droplets
        : namaProduk.includes('apar') || namaProduk.includes('pemadam')
          ? Flame
          : ShieldCheck;

    return (
        <div className="relative flex h-full min-h-48 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-red-50 via-white to-orange-50">
            <div className="absolute -top-12 -right-10 size-40 rounded-full bg-red-100/70 blur-2xl" />
            <div className="absolute -bottom-16 -left-10 size-44 rounded-full bg-orange-100/70 blur-2xl" />

            <div className="absolute top-5 left-5 size-3 rounded-full bg-red-200" />
            <div className="absolute right-8 bottom-7 size-5 rounded-full border-2 border-orange-200" />

            <div className="relative flex size-28 items-center justify-center rounded-[2rem] border border-red-100 bg-white shadow-xl shadow-red-900/10 transition duration-500 group-hover:scale-110 group-hover:-rotate-3">
                <div className="absolute inset-2 rounded-[1.5rem] border border-dashed border-red-100" />
                <Icon size={54} strokeWidth={1.5} className="text-red-600" />
            </div>

            <div className="absolute bottom-4 left-5 rounded-full border border-red-100 bg-white/90 px-3 py-1.5 text-[10px] font-bold tracking-wider text-red-600 uppercase shadow-sm">
                Safety Equipment
            </div>
        </div>
    );
}

function ServiceArtwork({ nama }: { nama: string }) {
    const namaJasa = nama.toLowerCase();

    const Icon: LucideIcon =
        namaJasa.includes('refill') || namaJasa.includes('isi ulang')
            ? RefreshCw
            : namaJasa.includes('pasang') || namaJasa.includes('instalasi')
              ? Wrench
              : ClipboardCheck;

    return (
        <div className="relative flex h-full min-h-48 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-gray-100 via-white to-red-50">
            <div className="absolute -top-12 -left-12 size-44 rounded-full bg-red-100/70 blur-2xl" />
            <div className="absolute -right-10 -bottom-16 size-44 rounded-full bg-gray-200/80 blur-2xl" />

            <div className="relative flex size-28 items-center justify-center rounded-[2rem] border border-gray-200 bg-white shadow-xl shadow-gray-900/10 transition duration-500 group-hover:scale-110 group-hover:rotate-3">
                <div className="absolute inset-2 rounded-[1.5rem] border border-dashed border-gray-200" />
                <Icon size={52} strokeWidth={1.5} className="text-red-600" />
            </div>

            <div className="absolute bottom-4 left-5 rounded-full border border-gray-200 bg-white/90 px-3 py-1.5 text-[10px] font-bold tracking-wider text-gray-600 uppercase shadow-sm">
                Professional Service
            </div>
        </div>
    );
}

export default function Beranda({ perusahaan, produk, jasa }: Props) {
    const namaPerusahaan = perusahaan.nama_perusahaan || 'Cahaya Indo Proteksi';

    const keunggulan = [
        {
            icon: ShieldCheck,
            title: 'Perlengkapan Keselamatan',
            description:
                'Berbagai kebutuhan perlindungan dan proteksi kebakaran tersedia dalam katalog kami.',
        },
        {
            icon: Wrench,
            title: 'Layanan Jasa',
            description:
                'Informasi layanan pemeliharaan, pengisian ulang, dan pemasangan peralatan.',
        },
        {
            icon: Truck,
            title: 'Informasi Produk',
            description:
                'Lihat informasi produk, harga, dan ketersediaan stok dengan mudah.',
        },
    ];

    return (
        <CustomerLayout>
            <Head title={`Beranda - ${namaPerusahaan}`} />

            {/* HERO */}
            <section
                id="beranda"
                className="relative isolate overflow-hidden bg-gray-950"
            >
                {/* Background gambar hero */}
                <div className="absolute inset-0 -z-20">
                    <img
                        src="/images/hero-peralatan-keselamatan.png"
                        alt=""
                        className="h-full w-full object-cover object-[78%_center] opacity-30 sm:object-center sm:opacity-100"
                    />
                </div>

                {/* Overlay agar teks tetap terbaca */}
                {/* Overlay agar teks tetap terbaca */}
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-gray-950/90 via-gray-950/75 to-gray-950/60 sm:from-gray-950 sm:via-gray-950/45 sm:to-transparent" />

                <div className="mx-auto flex min-h-[580px] max-w-7xl items-center px-5 py-20 sm:px-8 lg:min-h-[620px]">
                    <div className="relative z-10 max-w-xl">
                        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-gray-950/50 px-4 py-2 text-xs font-semibold tracking-wide text-red-300 backdrop-blur-sm sm:text-sm">
                            <ShieldCheck size={17} />
                            SOLUSI KESELAMATAN DAN PROTEKSI KEBAKARAN
                        </div>

                        <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                            Lindungi Aset dan Keselamatan Bersama{' '}
                            <span className="text-red-500">Kami.</span>
                        </h1>

                        <p className="mt-6 max-w-lg text-sm leading-7 text-gray-200 sm:text-base">
                            {perusahaan.deskripsi ||
                                'Temukan berbagai perlengkapan keselamatan, alat pemadam api, dan layanan proteksi kebakaran untuk kebutuhan Anda.'}
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <a
                                href="#produk"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-red-700"
                            >
                                Jelajahi Produk
                                <ArrowRight size={18} />
                            </a>

                            <a
                                href="#jasa"
                                className="inline-flex items-center justify-center rounded-xl border border-white/40 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
                            >
                                Lihat Layanan Jasa
                            </a>
                        </div>

                        <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/20 pt-6">
                            <div>
                                <p className="text-2xl font-extrabold text-white sm:text-3xl">
                                    {produk.length}
                                </p>
                                <p className="mt-1 text-xs leading-5 text-gray-300">
                                    Produk ditampilkan
                                </p>
                            </div>

                            <div>
                                <p className="text-2xl font-extrabold text-white sm:text-3xl">
                                    {jasa.length}
                                </p>
                                <p className="mt-1 text-xs leading-5 text-gray-300">
                                    Layanan tersedia
                                </p>
                            </div>

                            <div>
                                <p className="text-2xl font-extrabold text-white sm:text-3xl">
                                    1
                                </p>
                                <p className="mt-1 text-xs leading-5 text-gray-300">
                                    Mitra keselamatan Anda
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* KEUNGGULAN */}
            <section className="relative z-10 border-b border-gray-100 bg-white py-10 sm:py-12">
                <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:px-8 md:grid-cols-3">
                    {keunggulan.map((fitur) => {
                        const Icon = fitur.icon;

                        return (
                            <div
                                key={fitur.title}
                                className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-white p-5 transition hover:-translate-y-1 hover:border-red-100 hover:shadow-lg hover:shadow-gray-100"
                            >
                                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                    <Icon size={25} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">
                                        {fitur.title}
                                    </h3>
                                    <p className="mt-1 text-sm leading-6 text-gray-500">
                                        {fitur.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* PRODUK */}
            <section
                id="produk"
                className="scroll-mt-24 bg-gray-50 py-16 sm:py-20"
            >
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
                        <div>
                            <p className="text-xs font-extrabold tracking-[0.2em] text-red-600 uppercase">
                                Katalog Kami
                            </p>
                            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                                Produk Unggulan
                            </h2>
                            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-500">
                                Temukan perlengkapan keselamatan dan proteksi
                                kebakaran sesuai kebutuhan Anda.
                            </p>
                        </div>

                        <Link
                            href="/produk"
                            className="inline-flex items-center gap-2 text-sm font-bold text-red-600 transition hover:gap-3 hover:text-red-700"
                        >
                            Lihat Semua Produk
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    {produk.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {produk.map((item) => (
                                <article
                                    key={item.id_produk}
                                    className="group overflow-hidden rounded-2xl border border-gray-200/80 bg-white transition duration-300 hover:-translate-y-1 hover:border-red-100 hover:shadow-xl hover:shadow-gray-200/70"
                                >
                                    <div className="relative h-52 overflow-hidden">
                                        {item.gambar_url ? (
                                            <img
                                                src={item.gambar_url}
                                                alt={item.nama_produk}
                                                loading="lazy"
                                                className="h-full w-full bg-gray-50 object-contain p-5 transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <ProductArtwork
                                                nama={item.nama_produk}
                                            />
                                        )}

                                        <span className="absolute top-4 left-4 rounded-full border border-gray-100 bg-white/95 px-3 py-1.5 text-[11px] font-bold text-gray-600 shadow-sm">
                                            {item.nama_kategori || 'Produk'}
                                        </span>
                                    </div>

                                    <div className="p-5">
                                        <h3 className="line-clamp-2 min-h-12 leading-6 font-bold text-gray-900">
                                            {item.nama_produk}
                                        </h3>

                                        <div className="mt-4">
                                            <p className="text-xs text-gray-400">
                                                Harga
                                            </p>
                                            <p className="mt-1 text-xl font-extrabold text-red-600">
                                                {rupiah(item.harga)}
                                            </p>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                                            <span className="text-xs text-gray-500">
                                                Stok tersedia
                                            </span>
                                            <span
                                                className={`text-xs font-bold ${
                                                    item.stok > 0
                                                        ? 'text-green-600'
                                                        : 'text-red-600'
                                                }`}
                                            >
                                                {item.stok > 0
                                                    ? `${item.stok} unit`
                                                    : 'Stok habis'}
                                            </span>
                                        </div>

                                        <Link
                                            href={`/produk/${item.id_produk}`}
                                            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-600 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
                                        >
                                            Lihat Produk
                                            <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                            <Package
                                size={45}
                                className="mx-auto text-gray-300"
                            />
                            <h3 className="mt-4 font-bold text-gray-800">
                                Belum Ada Produk
                            </h3>
                            <p className="mt-2 text-sm text-gray-500">
                                Produk yang tersedia akan ditampilkan di sini.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* JASA */}
            <section id="jasa" className="scroll-mt-24 bg-white py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    <div className="mb-10">
                        <p className="text-xs font-extrabold tracking-[0.2em] text-red-600 uppercase">
                            Layanan Kami
                        </p>
                        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                            Layanan Jasa
                        </h2>
                        <p className="mt-3 max-w-xl text-sm leading-7 text-gray-500">
                            Layanan untuk mendukung kebutuhan pemeliharaan,
                            pemasangan, dan proteksi keselamatan Anda.
                        </p>
                    </div>

                    {jasa.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {jasa.map((item) => (
                                <article
                                    key={item.id_jasa}
                                    className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-red-100 hover:shadow-xl hover:shadow-gray-200/70"
                                >
                                    <div className="relative h-52 overflow-hidden">
                                        {item.gambar_url ? (
                                            <img
                                                src={item.gambar_url}
                                                alt={item.nama_jasa}
                                                loading="lazy"
                                                className="h-full w-full bg-gray-50 object-contain p-5 transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <ServiceArtwork
                                                nama={item.nama_jasa}
                                            />
                                        )}
                                    </div>

                                    <div className="p-6">
                                        <h3 className="text-lg font-bold text-gray-900">
                                            {item.nama_jasa}
                                        </h3>

                                        <p className="mt-3 line-clamp-3 min-h-[72px] text-sm leading-6 text-gray-500">
                                            {item.deskripsi ||
                                                'Informasi layanan akan tersedia lebih lanjut.'}
                                        </p>

                                        <div className="mt-5 border-t border-gray-100 pt-5">
                                            <p className="text-xs text-gray-400">
                                                Harga layanan
                                            </p>
                                            <p className="mt-1 text-xl font-extrabold text-red-600">
                                                {rupiah(item.harga)}
                                                {item.satuan && (
                                                    <span className="ml-1 text-xs font-medium text-gray-500">
                                                        / {item.satuan}
                                                    </span>
                                                )}
                                            </p>
                                        </div>

                                        <Link
                                            href={`/jasa/${item.id_jasa}`}
                                            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-red-600 transition hover:gap-3 hover:text-red-700"
                                        >
                                            Pesan Layanan
                                            <ArrowRight size={17} />
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
                            <Wrench
                                size={45}
                                className="mx-auto text-gray-300"
                            />
                            <h3 className="mt-4 font-bold text-gray-800">
                                Belum Ada Layanan
                            </h3>
                            <p className="mt-2 text-sm text-gray-500">
                                Informasi layanan jasa akan ditampilkan di sini.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* TENTANG KAMI */}
            <section
                id="tentang"
                className="scroll-mt-24 bg-gray-950 py-16 sm:py-20"
            >
                <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 md:grid-cols-2 md:items-center">
                    <div>
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-4 py-2 text-xs font-bold tracking-wider text-red-300 uppercase">
                            <Award size={16} />
                            Tentang Perusahaan
                        </div>

                        <h2 className="text-3xl leading-tight font-extrabold text-white sm:text-4xl">
                            {namaPerusahaan}
                        </h2>

                        <p className="mt-6 text-sm leading-8 text-gray-300">
                            {perusahaan.deskripsi ||
                                'Kami menyediakan perlengkapan keselamatan dan layanan proteksi kebakaran untuk memenuhi kebutuhan pelanggan.'}
                        </p>

                        <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-red-400">
                            <ShieldCheck size={21} />
                            Keselamatan adalah prioritas.
                        </div>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl backdrop-blur sm:p-9">
                        <div className="mb-7 flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-red-600/15 text-red-400">
                                <Sparkles size={22} />
                            </div>
                            <h3 className="text-xl font-bold text-white">
                                Informasi Perusahaan
                            </h3>
                        </div>

                        <div className="space-y-7">
                            <div className="flex gap-4">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-600/15 text-red-400">
                                    <MapPin size={21} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-white">
                                        Alamat
                                    </p>
                                    <p className="mt-1 text-sm leading-6 break-words text-gray-400">
                                        {perusahaan.alamat ||
                                            'Informasi belum tersedia'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-600/15 text-red-400">
                                    <Phone size={21} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-white">
                                        Nomor Telepon
                                    </p>
                                    <p className="mt-1 text-sm break-words text-gray-400">
                                        {perusahaan.nomor_telepon ||
                                            'Informasi belum tersedia'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-600/15 text-red-400">
                                    <Mail size={21} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-white">
                                        Email
                                    </p>
                                    <p className="mt-1 text-sm break-words text-gray-400">
                                        {perusahaan.email ||
                                            'Informasi belum tersedia'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </CustomerLayout>
    );
}
