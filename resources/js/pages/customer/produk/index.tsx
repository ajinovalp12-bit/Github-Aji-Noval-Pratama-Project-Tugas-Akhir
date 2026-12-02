import CustomerLayout from '@/layouts/customer_layout';
import { Head, Link } from '@inertiajs/react';
import {
    Search,
    Package,
    SlidersHorizontal,
    ArrowRight,
    ShieldCheck,
    ShoppingBag,
} from 'lucide-react';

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

interface Kategori {
    id_kategori: number;
    nama_kategori: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    produk: {
        data: Produk[];
        links: PaginationLink[];
        total: number;
    };
    kategoriProduk: Kategori[];
    filters: {
        search: string;
        kategori: string;
    };
}

const rupiah = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

export default function Index({ produk, kategoriProduk, filters }: Props) {
    return (
        <CustomerLayout>
            <Head title="Katalog Produk" />

            {/* HEADER KATALOG */}
            <section className="relative overflow-hidden bg-[#101827]">
                <div className="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-red-600/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-blue-500/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-4 py-2 text-xs font-bold tracking-wide text-red-300">
                            <ShieldCheck size={15} />
                            CAHAYA INDO PROTEKSI
                        </div>

                        <h1 className="mt-6 text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                            Perlengkapan Keselamatan untuk
                            <span className="text-red-500">
                                {' '}
                                Perlindungan Terbaik
                            </span>
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
                            Temukan berbagai perlengkapan keselamatan dan
                            proteksi kebakaran untuk mendukung keamanan
                            lingkungan kerja maupun bangunan Anda.
                        </p>
                    </div>
                </div>
            </section>

            {/* KATALOG PRODUK */}
            <section className="bg-gray-50 py-12 sm:py-16">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    {/* PENCARIAN DAN FILTER */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-5">
                            <p className="flex items-center gap-2 text-sm font-bold text-gray-900">
                                <SlidersHorizontal
                                    size={17}
                                    className="text-red-600"
                                />
                                Temukan Produk
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                Cari produk berdasarkan nama atau kategori.
                            </p>
                        </div>

                        <form
                            action="/produk"
                            method="GET"
                            className="grid gap-3 md:grid-cols-[1fr_240px_auto]"
                        >
                            <div className="relative">
                                <Search
                                    className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
                                    size={19}
                                />
                                <input
                                    type="text"
                                    name="search"
                                    defaultValue={filters.search}
                                    placeholder="Cari nama produk..."
                                    aria-label="Cari nama produk"
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pr-4 pl-11 text-sm text-gray-800 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:bg-white focus:ring-4 focus:ring-red-50"
                                />
                            </div>

                            <select
                                name="kategori"
                                defaultValue={filters.kategori}
                                aria-label="Pilih kategori produk"
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-700 transition outline-none focus:border-red-500 focus:bg-white focus:ring-4 focus:ring-red-50"
                            >
                                <option value="">Semua Kategori</option>
                                {kategoriProduk.map((item) => (
                                    <option
                                        key={item.id_kategori}
                                        value={item.id_kategori}
                                    >
                                        {item.nama_kategori}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.98]"
                            >
                                <Search size={17} />
                                Cari Produk
                            </button>
                        </form>
                    </div>

                    {/* JUDUL DAN JUMLAH PRODUK */}
                    <div className="mt-10 mb-7 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-xs font-bold tracking-[0.18em] text-red-600 uppercase">
                                Katalog Kami
                            </p>
                            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                                Semua Produk
                            </h2>
                            <p className="mt-2 text-sm text-gray-500">
                                Pilihan perlengkapan keselamatan untuk kebutuhan
                                Anda.
                            </p>
                        </div>

                        <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600">
                            <ShoppingBag size={16} className="text-red-600" />
                            <span>
                                <strong className="text-gray-900">
                                    {produk.total}
                                </strong>{' '}
                                produk ditemukan
                            </span>
                        </div>
                    </div>

                    {/* DAFTAR PRODUK */}
                    {produk.data.length > 0 ? (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {produk.data.map((item) => (
                                <Link
                                    key={item.id_produk}
                                    href={`/produk/${item.id_produk}`}
                                    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl hover:shadow-gray-200/70"
                                >
                                    {/* GAMBAR PRODUK */}
                                    <div className="relative flex h-56 items-center justify-center overflow-hidden bg-gray-50 p-5">
                                        {item.gambar_url ? (
                                            <img
                                                src={item.gambar_url}
                                                alt={item.nama_produk}
                                                loading="lazy"
                                                className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex size-24 items-center justify-center rounded-3xl bg-white shadow-sm">
                                                <Package
                                                    size={48}
                                                    strokeWidth={1.3}
                                                    className="text-gray-300"
                                                />
                                            </div>
                                        )}

                                        <span className="absolute top-4 left-4 max-w-[80%] truncate rounded-full border border-red-100 bg-white px-3 py-1.5 text-[10px] font-bold tracking-wide text-red-600 uppercase shadow-sm">
                                            {item.nama_kategori ?? 'Produk'}
                                        </span>
                                    </div>

                                    {/* INFORMASI PRODUK */}
                                    <div className="flex flex-1 flex-col p-5">
                                        <p className="text-xs text-gray-400">
                                            Kode: {item.kode_produk}
                                        </p>

                                        <h3 className="mt-2 line-clamp-2 min-h-12 leading-6 font-bold text-gray-900 transition group-hover:text-red-600">
                                            {item.nama_produk}
                                        </h3>

                                        <div className="mt-5 border-t border-gray-100 pt-4">
                                            <p className="text-[11px] font-medium tracking-wide text-gray-400 uppercase">
                                                Harga Produk
                                            </p>
                                            <p className="mt-1 text-lg font-extrabold text-red-600">
                                                {rupiah(item.harga)}
                                            </p>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between gap-2">
                                            <span
                                                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                                                    item.stok > 0
                                                        ? 'bg-green-50 text-green-700'
                                                        : 'bg-red-50 text-red-600'
                                                }`}
                                            >
                                                {item.stok > 0
                                                    ? `Stok: ${item.stok}`
                                                    : 'Stok Habis'}
                                            </span>

                                            <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 transition group-hover:text-red-600">
                                                Detail
                                                <ArrowRight
                                                    size={14}
                                                    className="transition group-hover:translate-x-1"
                                                />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-5 py-20 text-center">
                            <div className="mx-auto flex size-20 items-center justify-center rounded-2xl bg-gray-50">
                                <Package size={40} className="text-gray-300" />
                            </div>

                            <h3 className="mt-5 text-lg font-bold text-gray-900">
                                Produk Tidak Ditemukan
                            </h3>

                            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                                Maaf, produk yang Anda cari belum tersedia.
                                Silakan gunakan kata kunci atau kategori lain.
                            </p>

                            <Link
                                href="/produk"
                                className="mt-6 inline-flex items-center justify-center rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
                            >
                                Lihat Semua Produk
                            </Link>
                        </div>
                    )}

                    {/* PAGINATION */}
                    {produk.links.length > 3 && (
                        <div className="mt-12 flex flex-wrap justify-center gap-2">
                            {produk.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url ?? '#'}
                                    preserveScroll
                                    className={`flex min-h-10 min-w-10 items-center justify-center rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                                        link.active
                                            ? 'border-red-600 bg-red-600 text-white shadow-sm'
                                            : link.url
                                              ? 'border-gray-200 bg-white text-gray-600 hover:border-red-300 hover:text-red-600'
                                              : 'cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300'
                                    }`}
                                    aria-disabled={!link.url}
                                    onClick={(event) => {
                                        if (!link.url) {
                                            event.preventDefault();
                                        }
                                    }}
                                >
                                    <span
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </CustomerLayout>
    );
}
