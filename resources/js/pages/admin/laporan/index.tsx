import { useState, type FormEvent } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin_layout';
import {
    CalendarDays,
    Printer,
    RotateCcw,
    Search,
    Wallet,
    CreditCard,
    Clock3,
    CircleX,
    ShoppingBag,
    ClipboardList,
    CheckCircle2,
    Ban,
    FileText,
} from 'lucide-react';

interface Ringkasan {
    total_pesanan: number;
    pesanan_diproses: number;
    pesanan_selesai: number;
    pesanan_dibatalkan: number;
    menunggu_pembayaran: number;
    total_pendapatan: number;
    pembayaran_berhasil: number;
    pembayaran_menunggu: number;
    pembayaran_gagal: number;
}

interface Transaksi {
    id_pembayaran: number;
    kode_transaksi: string | null;
    metode_pembayaran: string;
    jumlah_pembayaran: number | string;
    status_pembayaran: string;
    waktu_pembayaran: string | null;
    id_pesanan: number;
    kode_pesanan: string;
    tanggal_pesanan: string;
    nama_pelanggan: string;
}

interface Pesanan {
    id_pesanan: number;
    kode_pesanan: string;
    tanggal_pesanan: string;
    total_harga: number | string;
    status_pesanan: string;
    nama_pelanggan: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedTransaksi {
    data: Transaksi[];
    links: PaginationLink[];
    total: number;
    from: number | null;
    to: number | null;
}

interface Props {
    filters: {
        tanggal_mulai: string;
        tanggal_akhir: string;
    };
    ringkasan: Ringkasan;
    transaksi: PaginatedTransaksi;
    daftarPesanan: Pesanan[];
}

const formatRupiah = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

const formatTanggal = (value: string | null) => {
    if (!value) return '-';

    return new Date(value).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
};

const statusPesanan: Record<string, string> = {
    menunggu_pembayaran: 'Menunggu Pembayaran',
    diproses: 'Diproses',
    dikirim: 'Dikirim',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
};

const styleStatusPesanan: Record<string, string> = {
    menunggu_pembayaran: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    diproses: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    dikirim: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
    selesai: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dibatalkan: 'bg-red-50 text-red-700 ring-red-600/20',
};

const statusPembayaran: Record<string, string> = {
    menunggu: 'Menunggu',
    berhasil: 'Berhasil',
    gagal: 'Gagal',
    kadaluarsa: 'Kadaluarsa',
};

const styleStatusPembayaran: Record<string, string> = {
    menunggu: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    berhasil: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    gagal: 'bg-red-50 text-red-700 ring-red-600/20',
    kadaluarsa: 'bg-gray-100 text-gray-600 ring-gray-500/20',
};

function Index({ filters, ringkasan, transaksi, daftarPesanan }: Props) {
    const [tanggalMulai, setTanggalMulai] = useState(filters.tanggal_mulai);
    const [tanggalAkhir, setTanggalAkhir] = useState(filters.tanggal_akhir);

    const handleFilter = (e: FormEvent) => {
        e.preventDefault();

        router.get(
            '/admin/laporan',
            {
                tanggal_mulai: tanggalMulai,
                tanggal_akhir: tanggalAkhir,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleReset = () => {
        setTanggalMulai('');
        setTanggalAkhir('');

        router.get(
            '/admin/laporan',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const kartuPenjualan = [
        {
            label: 'Total Pendapatan',
            value: formatRupiah(ringkasan.total_pendapatan),
            icon: Wallet,
            color: 'text-red-600',
            bg: 'bg-red-50',
            description: 'Pembayaran berhasil',
            isCurrency: true,
        },
        {
            label: 'Pembayaran Berhasil',
            value: ringkasan.pembayaran_berhasil,
            icon: CheckCircle2,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
            description: 'Transaksi berhasil',
        },
        {
            label: 'Menunggu Pembayaran',
            value: ringkasan.pembayaran_menunggu,
            icon: Clock3,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            description: 'Belum diselesaikan',
        },
        {
            label: 'Gagal / Kadaluarsa',
            value: ringkasan.pembayaran_gagal,
            icon: CircleX,
            color: 'text-red-600',
            bg: 'bg-red-50',
            description: 'Transaksi bermasalah',
        },
    ];

    const kartuPesanan = [
        {
            label: 'Total Pesanan',
            value: ringkasan.total_pesanan,
            icon: ShoppingBag,
            color: 'text-gray-700',
            bg: 'bg-gray-100',
        },
        {
            label: 'Menunggu Pembayaran',
            value: ringkasan.menunggu_pembayaran,
            icon: Clock3,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
        },
        {
            label: 'Diproses',
            value: ringkasan.pesanan_diproses,
            icon: ClipboardList,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
        },
        {
            label: 'Selesai',
            value: ringkasan.pesanan_selesai,
            icon: CheckCircle2,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
        },
        {
            label: 'Dibatalkan',
            value: ringkasan.pesanan_dibatalkan,
            icon: Ban,
            color: 'text-red-600',
            bg: 'bg-red-50',
        },
    ];

    return (
        <>
            <Head title="Laporan" />

            <div className="mx-auto w-full max-w-[1600px] space-y-7 print:space-y-5">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                            <FileText size={15} />
                            <span>Manajemen</span>
                            <span>/</span>
                            <span className="font-medium text-gray-700">
                                Laporan
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                            Laporan
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Ringkasan penjualan, pembayaran, dan pesanan.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex w-fit items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 print:hidden"
                    >
                        <Printer size={17} />
                        Cetak Laporan
                    </button>
                </div>

                {/* Filter Periode */}
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 print:hidden">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <CalendarDays size={20} />
                        </div>
                        <div>
                            <h2 className="font-semibold text-gray-900">
                                Filter Periode Laporan
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Pilih rentang tanggal untuk melihat laporan.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={handleFilter}
                        className="grid gap-4 md:grid-cols-2 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                    >
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Tanggal Mulai
                            </label>
                            <input
                                type="date"
                                value={tanggalMulai}
                                onChange={(e) =>
                                    setTanggalMulai(e.target.value)
                                }
                                max={tanggalAkhir || undefined}
                                required
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-700 [color-scheme:light] transition outline-none focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Tanggal Akhir
                            </label>
                            <input
                                type="date"
                                value={tanggalAkhir}
                                onChange={(e) =>
                                    setTanggalAkhir(e.target.value)
                                }
                                min={tanggalMulai || undefined}
                                required
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-700 [color-scheme:light] transition outline-none focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-100"
                            />
                        </div>

                        <div className="flex flex-wrap items-end gap-2 md:col-span-2 2xl:col-span-1">
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                <Search size={16} />
                                Terapkan
                            </button>

                            <button
                                type="button"
                                onClick={handleReset}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                            >
                                <RotateCcw size={15} />
                                Reset
                            </button>
                        </div>
                    </form>
                </section>

                {/* Laporan Penjualan */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Laporan Penjualan
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Pendapatan dihitung dari pembayaran berstatus
                            berhasil.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                        {kartuPenjualan.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-gray-500">
                                                {item.label}
                                            </p>
                                            <p
                                                className={`mt-3 font-bold break-words text-gray-900 ${item.isCurrency ? 'text-xl' : 'text-3xl'}`}
                                            >
                                                {item.value}
                                            </p>
                                        </div>

                                        <div
                                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
                                        >
                                            <Icon size={21} />
                                        </div>
                                    </div>
                                    <p className="mt-3 text-xs text-gray-400">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    {/* Rincian Transaksi */}
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
                            <div className="flex items-center gap-2">
                                <CreditCard
                                    size={18}
                                    className="text-red-600"
                                />
                                <h3 className="font-semibold text-gray-900">
                                    Rincian Transaksi Penjualan
                                </h3>
                            </div>
                            <p className="mt-1 text-sm text-gray-500">
                                Daftar pembayaran pelanggan berdasarkan periode.
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[950px] text-left text-sm">
                                <thead className="bg-gray-50 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-4">No.</th>
                                        <th className="px-5 py-4">
                                            Kode Transaksi
                                        </th>
                                        <th className="px-5 py-4">
                                            Kode Pesanan
                                        </th>
                                        <th className="px-5 py-4">Pelanggan</th>
                                        <th className="px-5 py-4">Metode</th>
                                        <th className="px-5 py-4">Jumlah</th>
                                        <th className="px-5 py-4">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {transaksi.data.length > 0 ? (
                                        transaksi.data.map((item, index) => (
                                            <tr
                                                key={item.id_pembayaran}
                                                className="transition hover:bg-gray-50/80"
                                            >
                                                <td className="px-5 py-4 text-gray-500">
                                                    {(transaksi.from ?? 1) +
                                                        index}
                                                </td>
                                                <td className="px-5 py-4 font-semibold text-gray-900">
                                                    {item.kode_transaksi ?? '-'}
                                                </td>
                                                <td className="px-5 py-4 font-medium text-gray-700">
                                                    {item.kode_pesanan}
                                                </td>
                                                <td className="px-5 py-4 text-gray-700">
                                                    {item.nama_pelanggan}
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">
                                                    {item.metode_pembayaran}
                                                </td>
                                                <td className="px-5 py-4 font-semibold whitespace-nowrap text-gray-800">
                                                    {formatRupiah(
                                                        item.jumlah_pembayaran,
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${
                                                            styleStatusPembayaran[
                                                                item
                                                                    .status_pembayaran
                                                            ] ??
                                                            'bg-gray-100 text-gray-700 ring-gray-500/20'
                                                        }`}
                                                    >
                                                        {statusPembayaran[
                                                            item
                                                                .status_pembayaran
                                                        ] ??
                                                            item.status_pembayaran}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-5 py-14 text-center"
                                            >
                                                <div className="flex flex-col items-center">
                                                    <CreditCard
                                                        size={30}
                                                        className="mb-3 text-gray-300"
                                                    />
                                                    <p className="font-medium text-gray-700">
                                                        Belum Ada Transaksi
                                                    </p>
                                                    <p className="mt-1 text-sm text-gray-500">
                                                        Tidak ada transaksi pada
                                                        periode ini.
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                            <p className="text-sm text-gray-500">
                                Menampilkan{' '}
                                <span className="font-semibold text-gray-700">
                                    {transaksi.from ?? 0}–{transaksi.to ?? 0}
                                </span>{' '}
                                dari{' '}
                                <span className="font-semibold text-gray-700">
                                    {transaksi.total}
                                </span>{' '}
                                transaksi
                            </p>

                            {transaksi.links.length > 3 && (
                                <div className="flex flex-wrap gap-1">
                                    {transaksi.links.map((link, index) => (
                                        <button
                                            key={index}
                                            type="button"
                                            disabled={!link.url}
                                            onClick={() => {
                                                if (link.url) {
                                                    router.visit(link.url, {
                                                        preserveScroll: true,
                                                        preserveState: true,
                                                    });
                                                }
                                            }}
                                            className={`min-w-9 rounded-lg border px-3 py-2 text-sm transition ${
                                                link.active
                                                    ? 'border-red-600 bg-red-600 text-white'
                                                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                                            } disabled:cursor-not-allowed disabled:opacity-40`}
                                        >
                                            <span
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Laporan Pesanan */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Laporan Pesanan
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Ringkasan status pesanan dalam periode yang dipilih.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                        {kartuPesanan.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                                >
                                    <div className="mb-4 flex items-center justify-between gap-3">
                                        <div
                                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
                                        >
                                            <Icon size={20} />
                                        </div>
                                        <span className="text-2xl font-bold text-gray-900">
                                            {item.value}
                                        </span>
                                    </div>
                                    <p className="text-sm font-medium text-gray-600">
                                        {item.label}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    {/* Rincian Pesanan */}
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
                            <div className="flex items-center gap-2">
                                <ShoppingBag
                                    size={18}
                                    className="text-red-600"
                                />
                                <h3 className="font-semibold text-gray-900">
                                    Rincian Pesanan
                                </h3>
                            </div>
                            <p className="mt-1 text-sm text-gray-500">
                                Daftar pesanan pelanggan berdasarkan periode.
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left text-sm">
                                <thead className="bg-gray-50 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-4">No.</th>
                                        <th className="px-5 py-4">
                                            Kode Pesanan
                                        </th>
                                        <th className="px-5 py-4">Pelanggan</th>
                                        <th className="px-5 py-4">Tanggal</th>
                                        <th className="px-5 py-4">Total</th>
                                        <th className="px-5 py-4">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {daftarPesanan.length > 0 ? (
                                        daftarPesanan.map((item, index) => (
                                            <tr
                                                key={item.id_pesanan}
                                                className="transition hover:bg-gray-50/80"
                                            >
                                                <td className="px-5 py-4 text-gray-500">
                                                    {index + 1}
                                                </td>
                                                <td className="px-5 py-4 font-semibold text-gray-900">
                                                    {item.kode_pesanan}
                                                </td>
                                                <td className="px-5 py-4 text-gray-700">
                                                    {item.nama_pelanggan}
                                                </td>
                                                <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                                                    {formatTanggal(
                                                        item.tanggal_pesanan,
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 font-semibold whitespace-nowrap text-gray-800">
                                                    {formatRupiah(
                                                        item.total_harga,
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${
                                                            styleStatusPesanan[
                                                                item
                                                                    .status_pesanan
                                                            ] ??
                                                            'bg-gray-100 text-gray-700 ring-gray-500/20'
                                                        }`}
                                                    >
                                                        {statusPesanan[
                                                            item.status_pesanan
                                                        ] ??
                                                            item.status_pesanan}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-5 py-14 text-center"
                                            >
                                                <div className="flex flex-col items-center">
                                                    <ShoppingBag
                                                        size={30}
                                                        className="mb-3 text-gray-300"
                                                    />
                                                    <p className="font-medium text-gray-700">
                                                        Belum Ada Pesanan
                                                    </p>
                                                    <p className="mt-1 text-sm text-gray-500">
                                                        Tidak ada pesanan pada
                                                        periode ini.
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {daftarPesanan.length === 100 && (
                            <p className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
                                Menampilkan maksimal 100 pesanan terbaru pada
                                periode ini.
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}

Index.layout = (page: React.ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default Index;
