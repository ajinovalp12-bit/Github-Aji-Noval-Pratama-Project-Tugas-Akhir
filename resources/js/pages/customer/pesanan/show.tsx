import { Head, Link, router } from '@inertiajs/react';
import CustomerLayout from '@/layouts/customer_layout';
import {
    ArrowLeft,
    Package,
    CalendarDays,
    MapPin,
    Phone,
    CreditCard,
    CheckCircle2,
    Clock,
    Printer,
    ClipboardList,
    ShieldCheck,
    UserRound,
    AlertCircle,
    XCircle,
} from 'lucide-react';

interface Pesanan {
    id_pesanan: number;
    kode_pesanan: string;
    tanggal_pesanan: string;
    total_harga: number;
    alamat_penerima: string | null;
    nomor_telepon: string;
    catatan: string | null;
    status_pesanan: string;
    nama_pelanggan: string;
    email: string;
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
    snap_redirect_url: string | null;
}

interface Riwayat {
    id_riwayat: number;
    status_sebelumnya: string | null;
    status_baru: string;
    keterangan: string | null;
    created_at: string;
}

interface Props {
    pesanan: Pesanan;
    detail: Detail[];
    pembayaran: Pembayaran | null;
    riwayat: Riwayat[];
    flash?: {
        success: string | null;
        error: string | null;
    };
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

const labelStatus = (status: string) => {
    const labels: Record<string, string> = {
        menunggu_pembayaran: 'Menunggu Pembayaran',
        diproses: 'Diproses',
        selesai: 'Selesai',
        dibatalkan: 'Dibatalkan',
        berhasil: 'Berhasil',
        gagal: 'Gagal',
        menunggu: 'Menunggu',
        kedaluwarsa: 'Kedaluwarsa',
    };

    return labels[status] ?? status;
};

const warnaStatus = (status: string) => {
    if (['selesai', 'berhasil'].includes(status)) {
        return 'bg-green-50 text-green-700 ring-green-200';
    }

    if (['dibatalkan', 'gagal'].includes(status)) {
        return 'bg-red-50 text-red-700 ring-red-200';
    }

    if (status === 'diproses') {
        return 'bg-blue-50 text-blue-700 ring-blue-200';
    }

    if (status === 'kedaluwarsa') {
        return 'bg-slate-100 text-slate-600 ring-slate-200';
    }

    return 'bg-amber-50 text-amber-700 ring-amber-200';
};

const metodePembayaran = (metode: string) => {
    const labels: Record<string, string> = {
        bank_transfer: 'Transfer Bank',
        credit_card: 'Kartu Kredit',
        Midtrans: 'Midtrans',
    };

    return labels[metode] ?? metode;
};

export default function PesananShow({
    pesanan,
    detail,
    pembayaran,
    riwayat,
    flash,
}: Props) {
    const batalkanPesanan = () => {
        const konfirmasi = window.confirm(
            `Apakah Anda yakin ingin membatalkan pesanan ${pesanan.kode_pesanan}?`,
        );

        if (!konfirmasi) return;

        router.post(
            `/riwayat-pesanan/${pesanan.id_pesanan}/batalkan`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <CustomerLayout>
            <Head title={`Detail Pesanan ${pesanan.kode_pesanan}`} />

            <div className="min-h-screen bg-slate-50 pb-16">
                {/* HEADER */}
                <div className="bg-slate-950">
                    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300">
                            <ClipboardList size={15} />
                            Informasi Transaksi
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                            Detail Pesanan
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                            Periksa informasi lengkap pesanan, pembayaran, dan
                            perkembangan status transaksi Anda.
                        </p>
                    </div>
                </div>

                <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
                    {/* FLASH MESSAGE */}
                    {flash?.error && (
                        <div
                            role="alert"
                            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700"
                        >
                            <AlertCircle
                                size={19}
                                className="mt-0.5 shrink-0"
                            />
                            <p>{flash.error}</p>
                        </div>
                    )}

                    {flash?.success && (
                        <div
                            role="status"
                            className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-700"
                        >
                            <CheckCircle2
                                size={19}
                                className="mt-0.5 shrink-0"
                            />
                            <p>{flash.success}</p>
                        </div>
                    )}

                    {/* NAVIGASI DAN AKSI */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <Link
                            href="/riwayat-pesanan"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-red-600"
                        >
                            <ArrowLeft size={18} />
                            Kembali ke Riwayat Pesanan
                        </Link>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            {/* LANJUTKAN PEMBAYARAN */}
                            {pesanan.status_pesanan === 'menunggu_pembayaran' &&
                                pembayaran?.status_pembayaran === 'menunggu' &&
                                pembayaran.snap_redirect_url && (
                                    <a
                                        href={pembayaran.snap_redirect_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
                                    >
                                        <CreditCard size={17} />
                                        Lanjutkan Pembayaran
                                    </a>
                                )}

                            {/* BATALKAN PESANAN */}
                            {pesanan.status_pesanan === 'menunggu_pembayaran' &&
                                pembayaran?.status_pembayaran ===
                                    'menunggu' && (
                                    <button
                                        type="button"
                                        onClick={batalkanPesanan}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 shadow-sm transition hover:bg-red-50"
                                    >
                                        <XCircle size={17} />
                                        Batalkan Pesanan
                                    </button>
                                )}

                            {/* CETAK INVOICE */}
                            <Link
                                href={`/riwayat-pesanan/${pesanan.id_pesanan}/invoice`}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
                            >
                                <Printer size={18} />
                                Cetak Invoice
                            </Link>
                        </div>
                    </div>
                    {/* RINGKASAN PESANAN */}
                    <div className="mb-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 p-5 sm:p-6">
                            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-slate-500">
                                        Kode Pesanan
                                    </p>

                                    <h2 className="mt-1 text-lg font-bold break-all text-slate-900 sm:text-xl">
                                        {pesanan.kode_pesanan}
                                    </h2>

                                    <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                                        <CalendarDays size={16} />
                                        {tanggal(pesanan.tanggal_pesanan)}
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <span
                                        className={`rounded-full px-4 py-2 text-xs font-semibold ring-1 ring-inset ${warnaStatus(pesanan.status_pesanan)}`}
                                    >
                                        {labelStatus(pesanan.status_pesanan)}
                                    </span>

                                    {pembayaran && (
                                        <span
                                            className={`rounded-full px-4 py-2 text-xs font-semibold ring-1 ring-inset ${warnaStatus(pembayaran.status_pembayaran)}`}
                                        >
                                            Pembayaran:{' '}
                                            {labelStatus(
                                                pembayaran.status_pembayaran,
                                            )}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-4 bg-slate-50/80 p-5 sm:grid-cols-2 sm:p-6">
                            <div>
                                <p className="text-xs text-slate-500">
                                    Total Pembayaran
                                </p>
                                <p className="mt-1 text-2xl font-bold text-red-600">
                                    {rupiah(pesanan.total_harga)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-500">
                                    Metode Pembayaran
                                </p>
                                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                                    <CreditCard
                                        size={17}
                                        className="text-slate-500"
                                    />
                                    {pembayaran
                                        ? metodePembayaran(
                                              pembayaran.metode_pembayaran,
                                          )
                                        : 'Belum tersedia'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* KOLOM UTAMA */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* ITEM PESANAN */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                        <Package size={22} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            Item Pesanan
                                        </h2>
                                        <p className="mt-0.5 text-sm text-slate-500">
                                            Produk dan layanan yang Anda pesan.
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-5">
                                    {detail.map((item) => {
                                        const nama =
                                            item.nama_produk ||
                                            item.nama_jasa ||
                                            (item.jenis_item === 'produk'
                                                ? 'Produk tidak tersedia'
                                                : 'Jasa tidak tersedia');

                                        return (
                                            <div
                                                key={item.id_detail}
                                                className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-slate-900">
                                                        {nama}
                                                    </p>

                                                    <p className="mt-1 text-sm text-slate-500">
                                                        {item.jenis_item ===
                                                        'produk'
                                                            ? 'Produk'
                                                            : 'Layanan Jasa'}{' '}
                                                        · {item.jumlah} item
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        Harga satuan:{' '}
                                                        {rupiah(item.harga)}
                                                    </p>
                                                </div>

                                                <p className="shrink-0 font-bold text-slate-900">
                                                    {rupiah(item.subtotal)}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="mt-6 border-t border-slate-200 pt-5">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="font-semibold text-slate-700">
                                            Total Pembayaran
                                        </span>
                                        <span className="text-xl font-bold text-red-600">
                                            {rupiah(pesanan.total_harga)}
                                        </span>
                                    </div>
                                </div>
                            </section>

                            {/* RIWAYAT STATUS */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                        <Clock size={22} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            Riwayat Status Pesanan
                                        </h2>
                                        <p className="mt-0.5 text-sm text-slate-500">
                                            Perkembangan status transaksi Anda.
                                        </p>
                                    </div>
                                </div>

                                {riwayat.length > 0 ? (
                                    <div className="space-y-0">
                                        {riwayat.map((item, index) => (
                                            <div
                                                key={item.id_riwayat}
                                                className="flex gap-4"
                                            >
                                                <div className="flex flex-col items-center">
                                                    <div
                                                        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                                                            index === 0
                                                                ? 'bg-green-50 text-green-600'
                                                                : 'bg-slate-100 text-slate-500'
                                                        }`}
                                                    >
                                                        {index === 0 ? (
                                                            <CheckCircle2
                                                                size={18}
                                                            />
                                                        ) : (
                                                            <Clock size={18} />
                                                        )}
                                                    </div>

                                                    {index !==
                                                        riwayat.length - 1 && (
                                                        <div className="my-1 min-h-10 w-px flex-1 bg-slate-200" />
                                                    )}
                                                </div>

                                                <div className="min-w-0 pb-6">
                                                    <p className="font-semibold text-slate-900">
                                                        {labelStatus(
                                                            item.status_baru,
                                                        )}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {tanggal(
                                                            item.created_at,
                                                        )}
                                                    </p>

                                                    {item.keterangan && (
                                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                                            {item.keterangan}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-500">
                                        Belum ada riwayat perubahan status.
                                    </p>
                                )}
                            </section>
                        </div>

                        {/* SIDEBAR */}
                        <div className="space-y-6">
                            {/* INFORMASI PENERIMA */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                        <UserRound size={20} />
                                    </div>
                                    <h2 className="font-bold text-slate-900">
                                        Informasi Penerima
                                    </h2>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Nama Pelanggan
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {pesanan.nama_pelanggan}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Email
                                        </p>
                                        <p className="mt-1 text-sm font-semibold break-all text-slate-800">
                                            {pesanan.email}
                                        </p>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <MapPin
                                            size={18}
                                            className="mt-1 shrink-0 text-slate-400"
                                        />
                                        <div className="min-w-0">
                                            <p className="text-xs text-slate-500">
                                                Alamat Penerima
                                            </p>
                                            <p className="mt-1 text-sm leading-6 whitespace-pre-line text-slate-800">
                                                {pesanan.alamat_penerima ||
                                                    'Belum tersedia'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <Phone
                                            size={18}
                                            className="mt-1 shrink-0 text-slate-400"
                                        />
                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Nomor Telepon
                                            </p>
                                            <p className="mt-1 text-sm text-slate-800">
                                                {pesanan.nomor_telepon}
                                            </p>
                                        </div>
                                    </div>

                                    {pesanan.catatan && (
                                        <div className="border-t border-slate-100 pt-4">
                                            <p className="text-xs text-slate-500">
                                                Catatan Pesanan
                                            </p>
                                            <p className="mt-1 text-sm leading-6 whitespace-pre-line text-slate-800">
                                                {pesanan.catatan}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* INFORMASI PEMBAYARAN */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                        <CreditCard size={20} />
                                    </div>
                                    <h2 className="font-bold text-slate-900">
                                        Informasi Pembayaran
                                    </h2>
                                </div>

                                {pembayaran ? (
                                    <div className="space-y-4">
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
                                            <p className="mt-1 text-base font-bold text-slate-900">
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
                                                className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${warnaStatus(pembayaran.status_pembayaran)}`}
                                            >
                                                {labelStatus(
                                                    pembayaran.status_pembayaran,
                                                )}
                                            </span>
                                        </div>

                                        {pembayaran.waktu_pembayaran && (
                                            <div>
                                                <p className="text-xs text-slate-500">
                                                    Waktu Pembayaran
                                                </p>
                                                <p className="mt-1 text-sm leading-6 text-slate-800">
                                                    {tanggal(
                                                        pembayaran.waktu_pembayaran,
                                                    )}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-sm leading-6 text-slate-500">
                                        Informasi pembayaran belum tersedia.
                                    </p>
                                )}
                            </section>

                            {/* CATATAN */}
                            <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
                                <div className="flex items-start gap-3">
                                    <ShieldCheck
                                        size={20}
                                        className="mt-0.5 shrink-0 text-green-600"
                                    />
                                    <div>
                                        <p className="text-sm font-bold text-green-800">
                                            Informasi Transaksi
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-green-700">
                                            Simpan kode pesanan dan invoice
                                            sebagai referensi transaksi Anda.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </CustomerLayout>
    );
}
