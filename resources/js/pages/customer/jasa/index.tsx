import CustomerLayout from '@/layouts/customer_layout';
import { Head, Link } from '@inertiajs/react';
import {
    Search,
    Wrench,
    SlidersHorizontal,
    ArrowRight,
    ShieldCheck,
    ClipboardCheck,
} from 'lucide-react';

interface Jasa {
    id_jasa: number;
    nama_jasa: string;
    deskripsi: string | null;
    harga: number | string;
    satuan: string | null;
    gambar_url: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    jasa: {
        data: Jasa[];
        links: PaginationLink[];
        total: number;
    };
    filters: {
        search: string;
    };
}

const rupiah = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

export default function Index({ jasa, filters }: Props) {
    return (
        <CustomerLayout>
            <Head title="Layanan Jasa" />

            {/* HEADER LAYANAN */}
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
                            Layanan Profesional untuk
                            <span className="text-red-500">
                                {' '}
                                Perlindungan Anda
                            </span>
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
                            Dapatkan layanan profesional untuk kebutuhan
                            pemeliharaan, pemasangan, dan proteksi kebakaran
                            demi mendukung keselamatan bangunan Anda.
                        </p>
                    </div>
                </div>
            </section>

            {/* DAFTAR LAYANAN */}
            <section className="bg-gray-50 py-12 sm:py-16">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    {/* PENCARIAN */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-5">
                            <p className="flex items-center gap-2 text-sm font-bold text-gray-900">
                                <SlidersHorizontal
                                    size={17}
                                    className="text-red-600"
                                />
                                Temukan Layanan
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                Cari layanan jasa sesuai kebutuhan Anda.
                            </p>
                        </div>

                        <form
                            action="/jasa"
                            method="GET"
                            className="flex flex-col gap-3 sm:flex-row"
                        >
                            <div className="relative flex-1">
                                <Search
                                    className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
                                    size={19}
                                />
                                <input
                                    type="text"
                                    name="search"
                                    defaultValue={filters.search}
                                    placeholder="Cari layanan jasa..."
                                    aria-label="Cari layanan jasa"
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pr-4 pl-11 text-sm text-gray-800 transition outline-none placeholder:text-gray-400 focus:border-red-500 focus:bg-white focus:ring-4 focus:ring-red-50"
                                />
                            </div>

                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.98]"
                            >
                                <Search size={17} />
                                Cari Layanan
                            </button>
                        </form>
                    </div>

                    {/* JUDUL DAN JUMLAH LAYANAN */}
                    <div className="mt-10 mb-7 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-xs font-bold tracking-[0.18em] text-red-600 uppercase">
                                Layanan Kami
                            </p>
                            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                                Semua Layanan Jasa
                            </h2>
                            <p className="mt-2 text-sm text-gray-500">
                                Solusi layanan untuk kebutuhan keselamatan dan
                                proteksi kebakaran.
                            </p>
                        </div>

                        <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600">
                            <ClipboardCheck
                                size={16}
                                className="text-red-600"
                            />
                            <span>
                                <strong className="text-gray-900">
                                    {jasa.total}
                                </strong>{' '}
                                layanan ditemukan
                            </span>
                        </div>
                    </div>

                    {/* KARTU LAYANAN */}
                    {jasa.data.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {jasa.data.map((item) => (
                                <Link
                                    key={item.id_jasa}
                                    href={`/jasa/${item.id_jasa}`}
                                    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl hover:shadow-gray-200/70"
                                >
                                    {/* GAMBAR */}
                                    <div className="relative flex h-60 items-center justify-center overflow-hidden bg-gray-50 p-6">
                                        {item.gambar_url ? (
                                            <img
                                                src={item.gambar_url}
                                                alt={item.nama_jasa}
                                                loading="lazy"
                                                className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex size-24 items-center justify-center rounded-3xl bg-white shadow-sm">
                                                <Wrench
                                                    size={48}
                                                    strokeWidth={1.3}
                                                    className="text-gray-300"
                                                />
                                            </div>
                                        )}

                                        <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-white px-3 py-1.5 text-[10px] font-bold tracking-wide text-red-600 uppercase shadow-sm">
                                            <ShieldCheck size={13} />
                                            Layanan Profesional
                                        </span>
                                    </div>

                                    {/* INFORMASI LAYANAN */}
                                    <div className="flex flex-1 flex-col p-5">
                                        <h3 className="line-clamp-2 min-h-14 text-lg leading-7 font-bold text-gray-900 transition group-hover:text-red-600">
                                            {item.nama_jasa}
                                        </h3>

                                        <p className="mt-2 line-clamp-3 min-h-[72px] text-sm leading-6 text-gray-500">
                                            {item.deskripsi ||
                                                'Informasi layanan belum tersedia.'}
                                        </p>

                                        <div className="mt-5 border-t border-gray-100 pt-4">
                                            <p className="text-[11px] font-medium tracking-wide text-gray-400 uppercase">
                                                Biaya Layanan
                                            </p>

                                            <p className="mt-1 text-xl font-extrabold text-red-600">
                                                {rupiah(item.harga)}
                                                {item.satuan && (
                                                    <span className="ml-1 text-sm font-semibold text-gray-500">
                                                        / {item.satuan}
                                                    </span>
                                                )}
                                            </p>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                                            <span className="text-xs font-medium text-gray-400">
                                                Informasi selengkapnya
                                            </span>

                                            <span className="inline-flex items-center gap-1 text-sm font-bold text-red-600 transition group-hover:gap-2">
                                                Lihat Detail
                                                <ArrowRight size={16} />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-5 py-20 text-center">
                            <div className="mx-auto flex size-20 items-center justify-center rounded-2xl bg-gray-50">
                                <Wrench size={40} className="text-gray-300" />
                            </div>

                            <h3 className="mt-5 text-lg font-bold text-gray-900">
                                Layanan Tidak Ditemukan
                            </h3>

                            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                                Maaf, layanan yang Anda cari belum tersedia.
                                Silakan gunakan kata kunci pencarian lain.
                            </p>

                            <Link
                                href="/jasa"
                                className="mt-6 inline-flex items-center justify-center rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
                            >
                                Lihat Semua Layanan
                            </Link>
                        </div>
                    )}

                    {/* PAGINATION */}
                    {jasa.links.length > 3 && (
                        <div className="mt-12 flex flex-wrap justify-center gap-2">
                            {jasa.links.map((link, index) => (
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
