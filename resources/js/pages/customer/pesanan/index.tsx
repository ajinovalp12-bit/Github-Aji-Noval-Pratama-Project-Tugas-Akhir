import { Head, Link } from '@inertiajs/react';
import CustomerLayout from '@/layouts/customer_layout';
import {
    Package,
    CalendarDays,
    CreditCard,
    Eye,
    ShoppingBag,
    ArrowRight,
    ClipboardList,
    ShieldCheck,
    ReceiptText,
} from 'lucide-react';

interface Pesanan {
    id_pesanan: number;
    kode_pesanan: string;
    tanggal_pesanan: string;
    total_harga: number;
    status_pesanan: string;
    status_pembayaran: string | null;
    metode_pembayaran: string | null;
}

interface Props {
    pesanan: Pesanan[];
}

const formatRupiah = (angka: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(angka));

const formatTanggal = (tanggal: string) =>
    new Date(tanggal).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });

const statusPesanan = (status: string) => {
    switch (status) {
        case 'menunggu_pembayaran':
            return {
                label: 'Menunggu Pembayaran',
                style: 'bg-amber-50 text-amber-700 ring-amber-200',
                dot: 'bg-amber-500',
            };
        case 'diproses':
            return {
                label: 'Diproses',
                style: 'bg-blue-50 text-blue-700 ring-blue-200',
                dot: 'bg-blue-500',
            };
        case 'selesai':
            return {
                label: 'Selesai',
                style: 'bg-green-50 text-green-700 ring-green-200',
                dot: 'bg-green-500',
            };
        case 'dibatalkan':
            return {
                label: 'Dibatalkan',
                style: 'bg-red-50 text-red-700 ring-red-200',
                dot: 'bg-red-500',
            };
        default:
            return {
                label: status,
                style: 'bg-slate-100 text-slate-700 ring-slate-200',
                dot: 'bg-slate-500',
            };
    }
};

const statusPembayaran = (status: string | null) => {
    switch (status) {
        case 'berhasil':
            return {
                label: 'Berhasil',
                style: 'bg-green-50 text-green-700 ring-green-200',
            };
        case 'gagal':
            return {
                label: 'Gagal',
                style: 'bg-red-50 text-red-700 ring-red-200',
            };
        case 'menunggu':
            return {
                label: 'Menunggu',
                style: 'bg-amber-50 text-amber-700 ring-amber-200',
            };
        case 'kedaluwarsa':
            return {
                label: 'Kedaluwarsa',
                style: 'bg-slate-100 text-slate-600 ring-slate-200',
            };
        default:
            return {
                label: 'Belum tersedia',
                style: 'bg-slate-100 text-slate-600 ring-slate-200',
            };
    }
};

const metodePembayaran = (metode: string | null) => {
    if (!metode) return 'Belum tersedia';

    const labels: Record<string, string> = {
        Midtrans: 'Midtrans',
        bank_transfer: 'Transfer Bank',
        credit_card: 'Kartu Kredit',
    };

    return labels[metode] ?? metode;
};

export default function PesananIndex({ pesanan }: Props) {
    return (
        <CustomerLayout>
            <Head title="Riwayat Pesanan" />

            <div className="min-h-screen bg-slate-50 pb-16">
                {/* HEADER */}
                <div className="bg-slate-950">
                    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-12">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300">
                            <ClipboardList size={15} />
                            Aktivitas Belanja
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                            Riwayat Pesanan
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                            Pantau pesanan, periksa status pembayaran, dan lihat
                            detail transaksi Anda dengan mudah.
                        </p>
                    </div>
                </div>

                <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
                    {/* RINGKASAN */}
                    <div className="mb-7 grid gap-4 sm:grid-cols-2">
                        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                <ShoppingBag size={23} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">
                                    Total Pesanan
                                </p>
                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {pesanan.length}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                                <ShieldCheck size={23} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">
                                    Transaksi Anda
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    Tersimpan dengan aman
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Informasi pesanan dapat diperiksa kembali.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* DAFTAR PESANAN */}
                    <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Daftar Transaksi
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                {pesanan.length > 0
                                    ? `Menampilkan ${pesanan.length} pesanan Anda`
                                    : 'Daftar pesanan Anda akan ditampilkan di sini.'}
                            </p>
                        </div>

                        <Link
                            href="/produk"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 transition hover:text-red-700"
                        >
                            Jelajahi Produk
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    {pesanan.length > 0 ? (
                        <div className="space-y-5">
                            {pesanan.map((item) => {
                                const status = statusPesanan(
                                    item.status_pesanan,
                                );
                                const pembayaran = statusPembayaran(
                                    item.status_pembayaran,
                                );

                                return (
                                    <article
                                        key={item.id_pesanan}
                                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300 hover:shadow-md"
                                    >
                                        {/* BAGIAN ATAS */}
                                        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
                                            <div className="min-w-0">
                                                <div className="mb-2 flex items-center gap-2">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                                                        <Package size={18} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-xs text-slate-500">
                                                            Kode Pesanan
                                                        </p>
                                                        <p className="text-sm font-bold break-all text-slate-900">
                                                            {item.kode_pesanan}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
                                                    <CalendarDays size={15} />
                                                    {formatTanggal(
                                                        item.tanggal_pesanan,
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${status.style}`}
                                                >
                                                    <span
                                                        className={`size-1.5 rounded-full ${status.dot}`}
                                                    />
                                                    {status.label}
                                                </span>

                                                <span
                                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${pembayaran.style}`}
                                                >
                                                    Pembayaran:{' '}
                                                    {pembayaran.label}
                                                </span>
                                            </div>
                                        </div>

                                        {/* BAGIAN BAWAH */}
                                        <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
                                            <div className="grid flex-1 gap-5 sm:grid-cols-2">
                                                <div>
                                                    <p className="mb-1 text-xs text-slate-500">
                                                        Total Pembayaran
                                                    </p>
                                                    <p className="text-xl font-bold text-slate-900">
                                                        {formatRupiah(
                                                            item.total_harga,
                                                        )}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="mb-1 flex items-center gap-1.5 text-xs text-slate-500">
                                                        <CreditCard size={14} />
                                                        Metode Pembayaran
                                                    </p>
                                                    <p className="text-sm font-semibold text-slate-800">
                                                        {metodePembayaran(
                                                            item.metode_pembayaran,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            <Link
                                                href={`/riwayat-pesanan/${item.id_pesanan}`}
                                                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 sm:w-auto"
                                            >
                                                <Eye size={17} />
                                                Lihat Detail
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                            <div className="mx-auto mb-5 flex size-20 items-center justify-center rounded-full bg-red-50">
                                <ReceiptText
                                    size={36}
                                    className="text-red-500"
                                />
                            </div>

                            <h2 className="text-xl font-bold text-slate-900">
                                Belum Ada Pesanan
                            </h2>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                                Anda belum memiliki riwayat pesanan. Silakan
                                jelajahi katalog produk dan layanan jasa kami
                                untuk memulai pemesanan.
                            </p>

                            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                                <Link
                                    href="/produk"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700"
                                >
                                    <Package size={17} />
                                    Lihat Produk
                                </Link>

                                <Link
                                    href="/jasa"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:text-red-600"
                                >
                                    Lihat Layanan Jasa
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </CustomerLayout>
    );
}
