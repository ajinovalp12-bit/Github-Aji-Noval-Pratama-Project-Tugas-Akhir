import { Head, Link } from '@inertiajs/react';
import CustomerLayout from '@/layouts/customer_layout';
import {
    ArrowLeft,
    Printer,
    ShieldCheck,
    FileText,
    CalendarDays,
    MapPin,
    Phone,
    Mail,
    CreditCard,
    CheckCircle2,
} from 'lucide-react';

interface Pesanan {
    kode_pesanan: string;
    tanggal_pesanan: string;
    total_harga: number;
    nama_pelanggan: string;
    email: string;
    alamat_penerima: string | null;
    nomor_telepon: string;
}

interface Detail {
    id_detail: number;
    jenis_item: string;
    jumlah: number;
    harga: number;
    subtotal: number;
    nama_produk: string | null;
    nama_jasa: string | null;
}

interface Pembayaran {
    metode_pembayaran: string;
    jumlah_pembayaran: number;
    status_pembayaran: string;
    waktu_pembayaran: string | null;
}

interface Props {
    pesanan: Pesanan;
    detail: Detail[];
    pembayaran: Pembayaran | null;
}

const rupiah = (angka: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(angka));

const tanggal = (value: string) =>
    new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

const metodePembayaran = (metode: string) => {
    const metodeLabel: Record<string, string> = {
        bank_transfer: 'Transfer Bank',
        credit_card: 'Kartu Kredit',
        gopay: 'GoPay',
        shopeepay: 'ShopeePay',
        qris: 'QRIS',
        cstore: 'Gerai Retail',
        Midtrans: 'Midtrans',
    };

    return metodeLabel[metode] ?? metode;
};

const statusPembayaran = (status: string) => {
    const labels: Record<string, string> = {
        berhasil: 'Berhasil',
        gagal: 'Gagal',
        menunggu: 'Menunggu Pembayaran',
        kedaluwarsa: 'Kedaluwarsa',
    };

    return labels[status] ?? status;
};

export default function Invoice({ pesanan, detail, pembayaran }: Props) {
    return (
        <CustomerLayout>
            <Head title={`Invoice ${pesanan.kode_pesanan}`} />

            <div className="min-h-screen bg-slate-50 px-5 py-8 print:bg-white print:px-0 print:py-0">
                <div className="mx-auto max-w-4xl">
                    {/* TOMBOL AKSI */}
                    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
                        <Link
                            href="/riwayat-pesanan"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-red-600"
                        >
                            <ArrowLeft size={18} />
                            Kembali ke Riwayat Pesanan
                        </Link>

                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
                        >
                            <Printer size={18} />
                            Cetak / Simpan PDF
                        </button>
                    </div>

                    {/* DOKUMEN INVOICE */}
                    <div
                        id="invoice-content"
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 md:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none"
                    >
                        {/* KOP INVOICE */}
                        <div className="flex flex-col justify-between gap-6 border-b-2 border-red-600 pb-7 sm:flex-row sm:items-start">
                            <div>
                                <div className="mb-4 flex items-center gap-3">
                                    <div className="flex size-12 items-center justify-center rounded-xl bg-red-600 text-white">
                                        <ShieldCheck size={28} />
                                    </div>

                                    <div>
                                        <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                                            Cahaya Indo Proteksi
                                        </h1>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Solusi Keselamatan Anda
                                        </p>
                                    </div>
                                </div>

                                <p className="text-sm font-semibold text-slate-800">
                                    CV Cahaya Indo Proteksi
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Penjualan Produk dan Pemesanan Jasa
                                </p>
                            </div>

                            <div className="sm:text-right">
                                <div className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-red-600">
                                    <FileText size={18} />
                                    <span className="text-2xl font-extrabold tracking-widest">
                                        INVOICE
                                    </span>
                                </div>

                                <p className="mt-3 flex items-center gap-2 text-sm text-slate-500 sm:justify-end">
                                    <CalendarDays size={15} />
                                    {tanggal(pesanan.tanggal_pesanan)}
                                </p>
                            </div>
                        </div>

                        {/* NOMOR INVOICE */}
                        <div className="my-7 rounded-xl border border-slate-200 bg-slate-50 p-5">
                            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                                Nomor Invoice / Pesanan
                            </p>

                            <p className="mt-2 text-lg font-extrabold break-all text-slate-900 sm:text-xl">
                                {pesanan.kode_pesanan}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                Simpan nomor ini sebagai referensi transaksi
                                Anda.
                            </p>
                        </div>

                        {/* INFORMASI PELANGGAN */}
                        <div className="mb-8 grid gap-7 sm:grid-cols-2">
                            <div>
                                <h2 className="mb-4 border-b border-slate-200 pb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    Ditagihkan Kepada
                                </h2>

                                <p className="font-bold text-slate-900">
                                    {pesanan.nama_pelanggan}
                                </p>

                                <p className="mt-2 flex items-start gap-2 text-sm break-all text-slate-600">
                                    <Mail
                                        size={15}
                                        className="mt-0.5 shrink-0"
                                    />
                                    {pesanan.email}
                                </p>
                            </div>

                            <div>
                                <h2 className="mb-4 border-b border-slate-200 pb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    Informasi Penerima
                                </h2>

                                <p className="flex items-start gap-2 text-sm leading-6 text-slate-700">
                                    <MapPin
                                        size={16}
                                        className="mt-1 shrink-0 text-slate-500"
                                    />
                                    {pesanan.alamat_penerima ||
                                        'Belum tersedia'}
                                </p>

                                <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                                    <Phone size={15} />
                                    {pesanan.nomor_telepon}
                                </p>
                            </div>
                        </div>

                        {/* RINCIAN ITEM */}
                        <div className="mb-7">
                            <h2 className="mb-4 text-sm font-bold tracking-wide text-slate-800 uppercase">
                                Rincian Pesanan
                            </h2>

                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-sm">
                                    <thead>
                                        <tr className="border-y border-slate-200 bg-slate-50 text-left">
                                            <th className="px-3 py-4 font-bold text-slate-700">
                                                Deskripsi
                                            </th>
                                            <th className="px-3 py-4 text-center font-bold whitespace-nowrap text-slate-700">
                                                Jumlah
                                            </th>
                                            <th className="px-3 py-4 text-right font-bold whitespace-nowrap text-slate-700">
                                                Harga
                                            </th>
                                            <th className="px-3 py-4 text-right font-bold whitespace-nowrap text-slate-700">
                                                Subtotal
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {detail.map((item) => {
                                            const nama =
                                                item.nama_produk ||
                                                item.nama_jasa ||
                                                (item.jenis_item === 'produk'
                                                    ? 'Produk tidak tersedia'
                                                    : 'Jasa tidak tersedia');

                                            return (
                                                <tr
                                                    key={item.id_detail}
                                                    className="border-b border-slate-100"
                                                >
                                                    <td className="px-3 py-5">
                                                        <p className="font-semibold text-slate-900">
                                                            {nama}
                                                        </p>
                                                        <p className="mt-1 text-xs text-slate-500">
                                                            {item.jenis_item ===
                                                            'produk'
                                                                ? 'Produk'
                                                                : 'Layanan Jasa'}
                                                        </p>
                                                    </td>

                                                    <td className="px-3 py-5 text-center text-slate-700">
                                                        {item.jumlah}
                                                    </td>

                                                    <td className="px-3 py-5 text-right whitespace-nowrap text-slate-700">
                                                        {rupiah(item.harga)}
                                                    </td>

                                                    <td className="px-3 py-5 text-right font-semibold whitespace-nowrap text-slate-900">
                                                        {rupiah(item.subtotal)}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* TOTAL */}
                        <div className="ml-auto max-w-sm rounded-xl bg-slate-50 p-5">
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-sm font-semibold text-slate-600">
                                    Total Pembayaran
                                </span>

                                <span className="text-xl font-extrabold text-red-600">
                                    {rupiah(pesanan.total_harga)}
                                </span>
                            </div>
                        </div>

                        {/* INFORMASI PEMBAYARAN */}
                        <div className="mt-8 rounded-xl border border-slate-200 p-5">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex size-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
                                    <CreditCard size={20} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Informasi Pembayaran
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Rincian metode dan status transaksi.
                                    </p>
                                </div>
                            </div>

                            {pembayaran ? (
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Metode Pembayaran
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {metodePembayaran(
                                                pembayaran.metode_pembayaran,
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Jumlah Pembayaran
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {rupiah(
                                                pembayaran.jumlah_pembayaran,
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Status Pembayaran
                                        </p>

                                        <span
                                            className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                                pembayaran.status_pembayaran ===
                                                'berhasil'
                                                    ? 'bg-green-50 text-green-700'
                                                    : pembayaran.status_pembayaran ===
                                                        'gagal'
                                                      ? 'bg-red-50 text-red-700'
                                                      : pembayaran.status_pembayaran ===
                                                          'kedaluwarsa'
                                                        ? 'bg-slate-100 text-slate-600'
                                                        : 'bg-amber-50 text-amber-700'
                                            }`}
                                        >
                                            {pembayaran.status_pembayaran ===
                                                'berhasil' && (
                                                <CheckCircle2 size={14} />
                                            )}
                                            {statusPembayaran(
                                                pembayaran.status_pembayaran,
                                            )}
                                        </span>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Waktu Pembayaran
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {pembayaran.waktu_pembayaran
                                                ? tanggal(
                                                      pembayaran.waktu_pembayaran,
                                                  )
                                                : 'Belum dibayar'}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500">
                                    Informasi pembayaran belum tersedia.
                                </p>
                            )}
                        </div>

                        {/* FOOTER INVOICE */}
                        <div className="mt-4 border-t border-slate-200 pt-3 text-center print:mt-2 print:pt-2">
                            <p className="font-bold text-slate-900">
                                Terima kasih telah bertransaksi!
                            </p>

                            <p className="mt-2 text-xs leading-5 text-slate-500">
                                Invoice ini dibuat secara elektronik oleh CV
                                Cahaya Indo Proteksi.
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Dokumen ini merupakan bukti transaksi pada
                                sistem e-commerce Cahaya Indo Proteksi.
                            </p>

                            <div className="mt-2 flex items-center justify-center gap-2 text-xs font-semibold text-red-600">
                                <ShieldCheck size={15} />
                                Cahaya Indo Proteksi
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
    @media print {
        @page {
            size: A4;
            margin: 7mm;
        }

        html,
        body {
            margin: 0 !important;
            padding: 0 !important;
            min-height: 0 !important;
            background: white !important;
        }

        #invoice-content {
            position: static !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            break-inside: auto;
        }

        #invoice-content * {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
        }

        #invoice-content tr {
            break-inside: avoid;
        }

        #invoice-content table {
            width: 100% !important;
        }

        #invoice-content section,
        #invoice-content .rounded-xl {
            break-inside: avoid;
        }
    }
`}</style>
        </CustomerLayout>
    );
}
