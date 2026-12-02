import type { ReactNode } from 'react';
import AdminLayout from '@/layouts/admin_layout';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowUpRight,
    CreditCard,
    UserRound,
    Mail,
    Receipt,
    ShoppingBag,
    CalendarDays,
    Clock3,
    Wallet,
    Hash,
    ShieldCheck,
} from 'lucide-react';

interface Pembayaran {
    id_pembayaran: number;
    id_pesanan: number;
    kode_transaksi: string | null;
    metode_pembayaran: string;
    jumlah_pembayaran: number;
    status_pembayaran: string;
    waktu_pembayaran: string | null;
    referensi_gateway: string | null;
    kode_pesanan: string;
    total_harga: number;
    status_pesanan: string;
    tanggal_pesanan: string;
    nama_pelanggan: string;
    email: string;
}

interface Props {
    pembayaran: Pembayaran;
}

const formatRupiah = (angka: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(angka);

const formatTanggal = (tanggal: string | null) =>
    tanggal
        ? new Date(tanggal).toLocaleString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
          })
        : '-';

const statusLabel: Record<string, string> = {
    menunggu: 'Menunggu',
    berhasil: 'Berhasil',
    gagal: 'Gagal',
    kadaluarsa: 'Kadaluarsa',
};

const statusPesananLabel: Record<string, string> = {
    menunggu_pembayaran: 'Menunggu Pembayaran',
    diproses: 'Diproses',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
};

const statusStyle: Record<string, string> = {
    menunggu: 'bg-amber-50 text-amber-700 ring-amber-200',
    berhasil: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    gagal: 'bg-red-50 text-red-700 ring-red-200',
    kadaluarsa: 'bg-gray-100 text-gray-600 ring-gray-200',
};

interface SectionTitleProps {
    icon: React.ElementType;
    title: string;
    description: string;
}

function SectionTitle({
    icon: Icon,
    title,
    description,
}: SectionTitleProps) {
    return (
        <div className="mb-6 flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                <Icon size={19} />
            </div>
            <div>
                <h2 className="font-semibold text-gray-900">{title}</h2>
                <p className="mt-1 text-xs text-gray-500">{description}</p>
            </div>
        </div>
    );
}

interface InfoItemProps {
    label: string;
    value: React.ReactNode;
    icon?: React.ElementType;
}

function InfoItem({ label, value, icon: Icon }: InfoItemProps) {
    return (
        <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                {label}
            </p>
            <div className="mt-2 flex items-start gap-2 text-sm font-medium text-gray-800">
                {Icon && (
                    <Icon
                        size={16}
                        className="mt-0.5 shrink-0 text-gray-400"
                    />
                )}
                <div className="min-w-0 break-words">{value}</div>
            </div>
        </div>
    );
}

export default function PembayaranShow({ pembayaran }: Props) {
    const statusPembayaran =
        statusLabel[pembayaran.status_pembayaran] ??
        pembayaran.status_pembayaran;

    const statusPesanan =
        statusPesananLabel[pembayaran.status_pesanan] ??
        pembayaran.status_pesanan;

    return (
        <>
            <Head title="Detail Pembayaran" />

            <div className="min-w-0 space-y-6 bg-gray-50 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                            <Wallet size={16} />
                            <span>Manajemen</span>
                            <span>/</span>
                            <Link
                                href="/admin/pembayaran"
                                className="transition hover:text-red-600"
                            >
                                Pembayaran
                            </Link>
                            <span>/</span>
                            <span className="font-medium text-red-600">
                                Detail
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                            Detail Pembayaran
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Informasi lengkap transaksi pembayaran pelanggan.
                        </p>
                    </div>

                    <Link
                        href="/admin/pembayaran"
                        className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-gray-300 hover:bg-gray-50"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </Link>
                </div>

                {/* Payment Summary */}
                <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:p-6">
                        <div className="flex items-center gap-4">
                            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                                <CreditCard size={27} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">
                                    Jumlah Pembayaran
                                </p>
                                <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                                    {formatRupiah(
                                        Number(pembayaran.jumlah_pembayaran),
                                    )}
                                </h2>
                                <p className="mt-1 text-xs text-gray-500">
                                    {pembayaran.kode_transaksi ?? '-'}
                                </p>
                            </div>
                        </div>

                        <div>
                            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                                Status Pembayaran
                            </p>
                            <span
                                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-inset ${
                                    statusStyle[pembayaran.status_pembayaran] ??
                                    'bg-gray-100 text-gray-700 ring-gray-200'
                                }`}
                            >
                                <span className="size-2 rounded-full bg-current" />
                                {statusPembayaran}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 border-t border-gray-100 bg-gray-50/70 p-5 sm:grid-cols-2 md:p-6">
                        <InfoItem
                            label="Kode Transaksi"
                            value={pembayaran.kode_transaksi ?? '-'}
                            icon={Hash}
                        />
                        <InfoItem
                            label="Metode Pembayaran"
                            value={pembayaran.metode_pembayaran}
                            icon={Wallet}
                        />
                    </div>
                </section>

                {/* Customer Information */}
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
                    <SectionTitle
                        icon={UserRound}
                        title="Informasi Pelanggan"
                        description="Identitas pelanggan yang melakukan transaksi."
                    />

                    <div className="grid gap-6 border-t border-gray-100 pt-5 md:grid-cols-2">
                        <InfoItem
                            label="Nama Pelanggan"
                            value={pembayaran.nama_pelanggan}
                            icon={UserRound}
                        />
                        <InfoItem
                            label="Email"
                            value={pembayaran.email}
                            icon={Mail}
                        />
                    </div>
                </section>

                {/* Transaction Information */}
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
                    <SectionTitle
                        icon={Receipt}
                        title="Informasi Transaksi"
                        description="Detail pembayaran dan referensi transaksi."
                    />

                    <div className="grid gap-x-8 gap-y-6 border-t border-gray-100 pt-5 md:grid-cols-2">
                        <InfoItem
                            label="Kode Transaksi"
                            value={pembayaran.kode_transaksi ?? '-'}
                            icon={Hash}
                        />
                        <InfoItem
                            label="Kode Pesanan"
                            value={pembayaran.kode_pesanan}
                            icon={ShoppingBag}
                        />
                        <InfoItem
                            label="Metode Pembayaran"
                            value={pembayaran.metode_pembayaran}
                            icon={Wallet}
                        />
                        <InfoItem
                            label="Jumlah Pembayaran"
                            value={formatRupiah(
                                Number(pembayaran.jumlah_pembayaran),
                            )}
                            icon={CreditCard}
                        />
                        <InfoItem
                            label="Waktu Pembayaran"
                            value={
                                pembayaran.waktu_pembayaran
                                    ? formatTanggal(pembayaran.waktu_pembayaran)
                                    : 'Belum dibayar'
                            }
                            icon={Clock3}
                        />
                        <InfoItem
                            label="Referensi Gateway"
                            value={pembayaran.referensi_gateway ?? '-'}
                            icon={ShieldCheck}
                        />
                    </div>
                </section>

                {/* Related Order */}
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
                    <SectionTitle
                        icon={ShoppingBag}
                        title="Informasi Pesanan Terkait"
                        description="Informasi pesanan yang terhubung dengan transaksi pembayaran ini."
                    />

                    <div className="grid gap-x-8 gap-y-6 border-t border-gray-100 pt-5 md:grid-cols-2">
                        <InfoItem
                            label="Kode Pesanan"
                            value={pembayaran.kode_pesanan}
                            icon={Receipt}
                        />
                        <InfoItem
                            label="Tanggal Pesanan"
                            value={formatTanggal(pembayaran.tanggal_pesanan)}
                            icon={CalendarDays}
                        />
                        <InfoItem
                            label="Total Pesanan"
                            value={formatRupiah(Number(pembayaran.total_harga))}
                            icon={CreditCard}
                        />
                        <InfoItem
                            label="Status Pesanan"
                            value={statusPesanan}
                            icon={ShoppingBag}
                        />
                    </div>

                    <div className="mt-6 border-t border-gray-100 pt-5">
                        <Link
                            href={`/admin/pesanan/${pembayaran.id_pesanan}`}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
                        >
                            Lihat Detail Pesanan
                            <ArrowUpRight size={16} />
                        </Link>
                    </div>
                </section>
            </div>
        </>
    );
}

PembayaranShow.layout = (page: ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
