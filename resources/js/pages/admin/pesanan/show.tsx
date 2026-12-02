import AdminLayout from '@/layouts/admin_layout';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    UserRound,
    ClipboardList,
    MapPin,
    Phone,
    Mail,
    CalendarDays,
    Package,
    CreditCard,
    Clock3,
    CheckCircle2,
    AlertTriangle,
    XCircle,
    History,
    ShieldCheck,
    ShoppingBag,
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
    nama_produk: string | null;
    nama_jasa: string | null;
    jumlah: number;
    harga: number;
    subtotal: number;
}

interface Pembayaran {
    id_pembayaran: number;
    metode_pembayaran: string;
    jumlah_pembayaran: number;
    status_pembayaran: string;
    waktu_pembayaran: string | null;
}

interface Riwayat {
    id_riwayat: number;
    status_sebelumnya: string | null;
    status_baru: string;
    keterangan: string | null;
    nama_pengguna: string | null;
    created_at: string;
}

interface Props {
    pesanan: Pesanan;
    detail: Detail[];
    pembayaran: Pembayaran[];
    riwayat: Riwayat[];
}

const formatRupiah = (angka: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(angka);

const formatTanggal = (tanggal: string) =>
    new Date(tanggal).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

const statusLabel: Record<string, string> = {
    menunggu_pembayaran: 'Menunggu Pembayaran',
    diproses: 'Diproses',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
    perlu_penanganan: 'Perlu Penanganan',
};

const statusStyle: Record<string, string> = {
    menunggu_pembayaran: 'bg-amber-50 text-amber-700 ring-amber-200',
    diproses: 'bg-blue-50 text-blue-700 ring-blue-200',
    selesai: 'bg-green-50 text-green-700 ring-green-200',
    dibatalkan: 'bg-red-50 text-red-700 ring-red-200',
    perlu_penanganan: 'bg-orange-50 text-orange-700 ring-orange-200',
};

const cardStyle =
    'overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm';

function SectionHeader({
    icon: Icon,
    title,
    description,
}: {
    icon: React.ElementType;
    title: string;
    description?: string;
}) {
    return (
        <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-4 md:px-6">
            <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
                <Icon size={19} />
            </div>
            <div>
                <h2 className="font-semibold text-gray-900">{title}</h2>
                {description && (
                    <p className="mt-0.5 text-xs text-gray-500">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

export default function PesananShow({
    pesanan,
    detail,
    pembayaran,
    riwayat,
}: Props) {
    const pembayaranBerhasil = pembayaran.some(
        (item) => item.status_pembayaran === 'berhasil',
    );

    const handleStatus = (status: string) => {
        const label = statusLabel[status] ?? status;

        if (
            window.confirm(
                `Yakin ingin mengubah status pesanan menjadi "${label}"?`,
            )
        ) {
            router.put(`/admin/pesanan/${pesanan.id_pesanan}/status`, {
                status_pesanan: status,
            });
        }
    };

    return (
        <>
            <Head title={`Detail Pesanan ${pesanan.kode_pesanan}`} />

            <div className="min-h-full space-y-6 bg-gray-50 p-4 md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">
                            <ShoppingBag size={16} />
                            <span>Manajemen Transaksi</span>
                            <span>/</span>
                            <span>Detail Pesanan</span>
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                            Detail Pesanan
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Informasi lengkap pesanan {pesanan.kode_pesanan}.
                        </p>
                    </div>

                    <Link
                        href="/admin/pesanan"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
                    >
                        <ArrowLeft size={16} />
                        Kembali ke Pesanan
                    </Link>
                </div>

                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-4 bg-gradient-to-r from-red-700 to-red-600 p-5 text-white md:flex-row md:items-center md:justify-between md:px-7 md:py-6">
                        <div>
                            <p className="text-sm font-medium text-red-100">
                                Kode Pesanan
                            </p>
                            <h2 className="mt-1 text-xl font-bold tracking-wide md:text-2xl">
                                {pesanan.kode_pesanan}
                            </h2>
                            <p className="mt-2 text-xs text-red-100">
                                Pesanan #{pesanan.id_pesanan}
                            </p>
                        </div>

                        <div>
                            <p className="mb-2 text-xs font-medium text-red-100">
                                Status Pesanan
                            </p>
                            <span
                                className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-inset ${
                                    statusStyle[pesanan.status_pesanan] ??
                                    'bg-gray-100 text-gray-700 ring-gray-200'
                                }`}
                            >
                                {statusLabel[pesanan.status_pesanan] ??
                                    pesanan.status_pesanan}
                            </span>
                        </div>
                    </div>

                    <div className="grid gap-4 p-5 sm:grid-cols-2 md:grid-cols-3 md:px-7">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                <CalendarDays size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">
                                    Tanggal Pesanan
                                </p>
                                <p className="mt-1 text-sm font-semibold text-gray-800">
                                    {formatTanggal(pesanan.tanggal_pesanan)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-green-50 p-3 text-green-600">
                                <Package size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">
                                    Jumlah Item
                                </p>
                                <p className="mt-1 text-sm font-semibold text-gray-800">
                                    {detail.reduce(
                                        (total, item) =>
                                            total + Number(item.jumlah),
                                        0,
                                    )}{' '}
                                    item
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-red-50 p-3 text-red-600">
                                <CreditCard size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">
                                    Total Pesanan
                                </p>
                                <p className="mt-1 text-base font-bold text-gray-900">
                                    {formatRupiah(Number(pesanan.total_harga))}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 xl:grid-cols-2">
                    <section className={cardStyle}>
                        <SectionHeader
                            icon={UserRound}
                            title="Informasi Pelanggan"
                            description="Data pelanggan dan penerima pesanan"
                        />

                        <div className="space-y-5 p-5 md:p-6">
                            <div className="flex items-start gap-3">
                                <UserRound
                                    size={18}
                                    className="mt-0.5 text-gray-400"
                                />
                                <div>
                                    <p className="text-xs text-gray-500">
                                        Nama Pelanggan
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-gray-800">
                                        {pesanan.nama_pelanggan}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Mail
                                    size={18}
                                    className="mt-0.5 text-gray-400"
                                />
                                <div className="min-w-0">
                                    <p className="text-xs text-gray-500">
                                        Email
                                    </p>
                                    <p className="mt-1 text-sm font-medium break-all text-gray-800">
                                        {pesanan.email}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Phone
                                    size={18}
                                    className="mt-0.5 text-gray-400"
                                />
                                <div>
                                    <p className="text-xs text-gray-500">
                                        Nomor Telepon
                                    </p>
                                    <p className="mt-1 text-sm font-medium text-gray-800">
                                        {pesanan.nomor_telepon || '-'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <MapPin
                                    size={18}
                                    className="mt-0.5 text-gray-400"
                                />
                                <div>
                                    <p className="text-xs text-gray-500">
                                        Alamat Penerima
                                    </p>
                                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-gray-800">
                                        {pesanan.alamat_penerima ?? '-'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className={cardStyle}>
                        <SectionHeader
                            icon={ClipboardList}
                            title="Informasi Pesanan"
                            description="Catatan dan status transaksi"
                        />

                        <div className="space-y-5 p-5 md:p-6">
                            <div>
                                <p className="text-xs text-gray-500">
                                    Kode Pesanan
                                </p>
                                <p className="mt-1 text-sm font-semibold text-gray-800">
                                    {pesanan.kode_pesanan}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    Tanggal Pesanan
                                </p>
                                <p className="mt-1 text-sm font-medium text-gray-800">
                                    {formatTanggal(pesanan.tanggal_pesanan)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    Catatan Pelanggan
                                </p>
                                <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-gray-800">
                                    {pesanan.catatan || '-'}
                                </p>
                            </div>

                            <div className="border-t border-gray-100 pt-4">
                                <p className="text-xs text-gray-500">
                                    Total Pesanan
                                </p>
                                <p className="mt-1 text-xl font-bold text-gray-900">
                                    {formatRupiah(Number(pesanan.total_harga))}
                                </p>
                            </div>
                        </div>
                    </section>
                </div>

                <section className={cardStyle}>
                    <SectionHeader
                        icon={Package}
                        title="Item Pesanan"
                        description="Daftar produk dan jasa yang dipesan pelanggan"
                    />

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] text-left text-sm">
                            <thead className="bg-gray-50/80 text-xs tracking-wide text-gray-500 uppercase">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        Nama Item
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Jenis
                                    </th>
                                    <th className="px-5 py-4 text-center font-semibold">
                                        Jumlah
                                    </th>
                                    <th className="px-5 py-4 text-right font-semibold">
                                        Harga
                                    </th>
                                    <th className="px-5 py-4 text-right font-semibold">
                                        Subtotal
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {detail.length > 0 ? (
                                    detail.map((item) => (
                                        <tr
                                            key={item.id_detail}
                                            className="hover:bg-gray-50/70"
                                        >
                                            <td className="px-5 py-4 font-semibold text-gray-800">
                                                {item.nama_produk ??
                                                    item.nama_jasa ??
                                                    'Item tidak tersedia'}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 capitalize">
                                                    {item.jenis_item}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-center text-gray-600">
                                                {item.jumlah}
                                            </td>
                                            <td className="px-5 py-4 text-right whitespace-nowrap text-gray-600">
                                                {formatRupiah(
                                                    Number(item.harga),
                                                )}
                                            </td>
                                            <td className="px-5 py-4 text-right font-semibold whitespace-nowrap text-gray-800">
                                                {formatRupiah(
                                                    Number(item.subtotal),
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-5 py-12 text-center text-gray-500"
                                        >
                                            Belum ada detail item.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-end border-t border-gray-100 bg-gray-50/70 px-5 py-4">
                        <div className="text-right">
                            <p className="text-xs text-gray-500">
                                Total Pembayaran Pesanan
                            </p>
                            <p className="mt-1 text-xl font-bold text-gray-900">
                                {formatRupiah(Number(pesanan.total_harga))}
                            </p>
                        </div>
                    </div>
                </section>

                <section className={cardStyle}>
                    <SectionHeader
                        icon={CreditCard}
                        title="Informasi Pembayaran"
                        description="Status dan metode pembayaran pelanggan"
                    />

                    <div className="p-5 md:p-6">
                        {pembayaran.length > 0 ? (
                            <div className="grid gap-4 md:grid-cols-2">
                                {pembayaran.map((item) => (
                                    <div
                                        key={item.id_pembayaran}
                                        className="rounded-xl border border-gray-200 bg-gray-50/70 p-4"
                                    >
                                        <div className="mb-4 flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2">
                                                <div className="rounded-lg bg-white p-2 text-gray-500 shadow-sm">
                                                    <CreditCard size={17} />
                                                </div>
                                                <span className="text-sm font-semibold text-gray-800">
                                                    {item.metode_pembayaran}
                                                </span>
                                            </div>
                                            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-gray-600 ring-1 ring-gray-200">
                                                {item.status_pembayaran}
                                            </span>
                                        </div>

                                        <p className="text-xs text-gray-500">
                                            Jumlah Pembayaran
                                        </p>
                                        <p className="mt-1 text-lg font-bold text-gray-900">
                                            {formatRupiah(
                                                Number(item.jumlah_pembayaran),
                                            )}
                                        </p>

                                        <div className="mt-4 flex items-center gap-2 border-t border-gray-200 pt-3 text-xs text-gray-500">
                                            <Clock3 size={14} />
                                            <span>
                                                {item.waktu_pembayaran
                                                    ? formatTanggal(
                                                          item.waktu_pembayaran,
                                                      )
                                                    : 'Belum dibayar'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="py-6 text-center text-sm text-gray-500">
                                Belum ada data pembayaran.
                            </p>
                        )}
                    </div>
                </section>

                <section className={cardStyle}>
                    <SectionHeader
                        icon={ShieldCheck}
                        title="Perbarui Status Pesanan"
                        description="Pengelolaan status berdasarkan kondisi pembayaran dan pengerjaan"
                    />

                    <div className="p-5 md:p-6">
                        <div className="mb-5 flex flex-wrap items-center gap-2">
                            <span className="text-sm text-gray-500">
                                Status saat ini:
                            </span>
                            <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                                    statusStyle[pesanan.status_pesanan] ??
                                    'bg-gray-100 text-gray-700 ring-gray-200'
                                }`}
                            >
                                {statusLabel[pesanan.status_pesanan] ??
                                    pesanan.status_pesanan}
                            </span>
                        </div>

                        {pesanan.status_pesanan === 'diproses' &&
                        pembayaranBerhasil ? (
                            <div className="space-y-4">
                                <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                                    <CheckCircle2
                                        size={20}
                                        className="mt-0.5 shrink-0 text-blue-600"
                                    />
                                    <div>
                                        <p className="text-sm font-semibold text-blue-800">
                                            Pembayaran berhasil.
                                        </p>
                                        <p className="mt-1 text-sm text-blue-700">
                                            Pesanan sudah dapat diselesaikan
                                            oleh admin.
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleStatus('selesai')}
                                    className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
                                >
                                    <CheckCircle2 size={17} />
                                    Selesaikan Pesanan
                                </button>
                            </div>
                        ) : pesanan.status_pesanan === 'menunggu_pembayaran' ? (
                            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                <Clock3
                                    size={20}
                                    className="mt-0.5 shrink-0 text-amber-600"
                                />
                                <div>
                                    <p className="text-sm font-semibold text-amber-800">
                                        Menunggu Pembayaran
                                    </p>
                                    <p className="mt-1 text-sm text-amber-700">
                                        Pesanan belum dapat diproses sampai
                                        pembayaran berhasil dikonfirmasi oleh
                                        Midtrans.
                                    </p>
                                </div>
                            </div>
                        ) : pesanan.status_pesanan === 'perlu_penanganan' ? (
                            <div className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4">
                                <AlertTriangle
                                    size={20}
                                    className="mt-0.5 shrink-0 text-orange-600"
                                />
                                <div>
                                    <p className="text-sm font-semibold text-orange-800">
                                        Perlu Penanganan Admin
                                    </p>
                                    <p className="mt-1 text-sm text-orange-700">
                                        Pembayaran berhasil setelah pesanan
                                        dibatalkan. Periksa ketersediaan stok
                                        dan tindak lanjuti pesanan secara
                                        manual.
                                    </p>
                                </div>
                            </div>
                        ) : pesanan.status_pesanan === 'selesai' ? (
                            <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
                                <CheckCircle2
                                    size={20}
                                    className="mt-0.5 shrink-0 text-green-600"
                                />
                                <div>
                                    <p className="text-sm font-semibold text-green-800">
                                        Pesanan sudah selesai.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                                <XCircle
                                    size={20}
                                    className="mt-0.5 shrink-0 text-red-600"
                                />
                                <div>
                                    <p className="text-sm font-semibold text-red-800">
                                        Pesanan telah dibatalkan.
                                    </p>
                                    <p className="mt-1 text-sm text-red-700">
                                        Pesanan yang dibatalkan tidak dapat
                                        diselesaikan melalui halaman ini.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <section className={cardStyle}>
                    <SectionHeader
                        icon={History}
                        title="Riwayat Status Pesanan"
                        description="Catatan perubahan status pesanan"
                    />

                    <div className="p-5 md:p-6">
                        {riwayat.length > 0 ? (
                            <div className="space-y-0">
                                {riwayat.map((item, index) => (
                                    <div
                                        key={item.id_riwayat}
                                        className="relative flex gap-4 pb-7 last:pb-0"
                                    >
                                        <div className="relative flex flex-col items-center">
                                            <div className="z-10 rounded-full border-4 border-white bg-red-100 p-2 text-red-600 shadow-sm">
                                                <History size={15} />
                                            </div>
                                            {index !== riwayat.length - 1 && (
                                                <div className="absolute top-9 h-full w-px bg-gray-200" />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1 pb-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="text-sm font-semibold text-gray-800">
                                                    {statusLabel[
                                                        item.status_baru
                                                    ] ?? item.status_baru}
                                                </p>
                                                <span className="text-xs text-gray-400">
                                                    {formatTanggal(
                                                        item.created_at,
                                                    )}
                                                </span>
                                            </div>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Status sebelumnya:{' '}
                                                {item.status_sebelumnya
                                                    ? (statusLabel[
                                                          item.status_sebelumnya
                                                      ] ??
                                                      item.status_sebelumnya)
                                                    : '-'}
                                            </p>

                                            <p className="mt-2 text-sm leading-relaxed text-gray-600">
                                                {item.keterangan ?? '-'}
                                            </p>

                                            <p className="mt-2 text-xs text-gray-400">
                                                Oleh{' '}
                                                {item.nama_pengguna ??
                                                    'Pengguna'}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="py-6 text-center text-sm text-gray-500">
                                Belum ada riwayat perubahan status.
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}

PesananShow.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
