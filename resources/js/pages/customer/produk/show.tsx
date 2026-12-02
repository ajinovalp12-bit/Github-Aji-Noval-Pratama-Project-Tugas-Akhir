import CustomerLayout from '@/layouts/customer_layout';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Package,
    ShoppingCart,
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    Truck,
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

interface Props {
    produk: Produk;
}

const rupiah = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

export default function Show({ produk }: Props) {
    const stokTersedia = produk.stok > 0;

    const tambahKeranjang = () => {
        router.post(`/keranjang/produk/${produk.id_produk}`, {
            jumlah: 1,
        });
    };

    return (
        <CustomerLayout>
            <Head title={`${produk.nama_produk} | Detail Produk`} />

            <section className="min-h-screen bg-gray-50 py-8 sm:py-12">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    {/* BREADCRUMB */}
                    <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
                        <Link
                            href="/produk"
                            className="inline-flex items-center gap-2 font-semibold text-gray-500 transition hover:text-red-600"
                        >
                            <ArrowLeft size={17} />
                            Kembali ke Katalog
                        </Link>
                        <span className="text-gray-300">/</span>
                        <span className="text-gray-500">Detail Produk</span>
                    </div>

                    {/* DETAIL PRODUK */}
                    <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
                        {/* GAMBAR PRODUK */}
                        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                            <div className="relative flex min-h-[350px] items-center justify-center bg-white p-6 sm:min-h-[480px] sm:p-10">
                                <div className="pointer-events-none absolute top-0 right-0 size-64 rounded-full bg-red-50 blur-3xl" />

                                {produk.gambar_url ? (
                                    <img
                                        src={produk.gambar_url}
                                        alt={produk.nama_produk}
                                        className="relative z-10 max-h-[430px] w-full object-contain"
                                    />
                                ) : (
                                    <div className="relative z-10 flex size-32 items-center justify-center rounded-3xl bg-gray-50">
                                        <Package
                                            size={75}
                                            strokeWidth={1.2}
                                            className="text-gray-300"
                                        />
                                    </div>
                                )}

                                <div className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full border border-gray-100 bg-white/95 px-4 py-2 text-xs font-semibold text-gray-600 shadow-sm">
                                    <ShieldCheck
                                        size={15}
                                        className="text-red-600"
                                    />
                                    Produk Keselamatan
                                </div>
                            </div>
                        </div>

                        {/* INFORMASI PRODUK */}
                        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold tracking-wide text-red-600 uppercase">
                                    {produk.nama_kategori ?? 'Produk'}
                                </span>

                                <span className="text-xs font-medium text-gray-400">
                                    Kode: {produk.kode_produk}
                                </span>
                            </div>

                            <h1 className="mt-6 text-2xl leading-tight font-extrabold tracking-tight text-gray-900 sm:text-3xl lg:text-4xl">
                                {produk.nama_produk}
                            </h1>

                            <div className="mt-7 border-y border-gray-100 py-6">
                                <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                                    Harga Produk
                                </p>

                                <p className="mt-2 text-3xl font-extrabold tracking-tight text-red-600 sm:text-4xl">
                                    {rupiah(produk.harga)}
                                </p>
                            </div>

                            {/* STATUS STOK */}
                            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
                                <div
                                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                                        stokTersedia
                                            ? 'bg-green-100 text-green-600'
                                            : 'bg-red-100 text-red-600'
                                    }`}
                                >
                                    {stokTersedia ? (
                                        <CheckCircle2 size={22} />
                                    ) : (
                                        <AlertCircle size={22} />
                                    )}
                                </div>

                                <div>
                                    <p className="text-xs font-medium text-gray-500">
                                        Ketersediaan Produk
                                    </p>
                                    <p
                                        className={`mt-1 text-sm font-bold ${
                                            stokTersedia
                                                ? 'text-green-700'
                                                : 'text-red-600'
                                        }`}
                                    >
                                        {stokTersedia
                                            ? `${produk.stok} unit tersedia`
                                            : 'Stok sedang habis'}
                                    </p>
                                </div>
                            </div>

                            {/* TOMBOL KERANJANG */}
                            <button
                                type="button"
                                onClick={tambahKeranjang}
                                disabled={!stokTersedia}
                                className="mt-7 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-red-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-xl disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-none"
                            >
                                <ShoppingCart size={20} />
                                {stokTersedia
                                    ? 'Tambah ke Keranjang'
                                    : 'Stok Tidak Tersedia'}
                            </button>

                            {/* INFORMASI PENDUKUNG */}
                            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                <div className="flex items-center gap-3 rounded-xl border border-gray-100 p-3">
                                    <ShieldCheck
                                        size={21}
                                        className="shrink-0 text-red-600"
                                    />
                                    <p className="text-xs leading-5 font-medium text-gray-600">
                                        Perlengkapan keselamatan
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 rounded-xl border border-gray-100 p-3">
                                    <Truck
                                        size={21}
                                        className="shrink-0 text-red-600"
                                    />
                                    <p className="text-xs leading-5 font-medium text-gray-600">
                                        Pemesanan melalui website
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* DESKRIPSI */}
                    <div className="mt-8 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                <Package size={22} />
                            </div>

                            <div>
                                <h2 className="font-extrabold text-gray-900">
                                    Deskripsi Produk
                                </h2>
                                <p className="mt-1 text-xs text-gray-400">
                                    Informasi lengkap mengenai produk
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 border-t border-gray-100 pt-6">
                            <p className="text-sm leading-8 whitespace-pre-line text-gray-600">
                                {produk.deskripsi ||
                                    'Informasi deskripsi produk belum tersedia.'}
                            </p>
                        </div>
                    </div>

                    {/* KEMBALI KE KATALOG */}
                    <div className="mt-8 text-center">
                        <Link
                            href="/produk"
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-600 transition hover:border-red-200 hover:text-red-600"
                        >
                            <ArrowLeft size={17} />
                            Kembali ke Semua Produk
                        </Link>
                    </div>
                </div>
            </section>
        </CustomerLayout>
    );
}
