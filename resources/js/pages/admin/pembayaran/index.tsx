import { useState } from 'react';
import AdminLayout from '@/layouts/admin_layout';
import { Head, Link, router } from '@inertiajs/react';
import {
    CreditCard,
    Search,
    RotateCcw,
    Receipt,
    UserRound,
    CalendarDays,
    ArrowUpRight,
    Wallet,
} from 'lucide-react';

interface Pembayaran {
    id_pembayaran: number;
    kode_transaksi: string | null;
    metode_pembayaran: string;
    jumlah_pembayaran: number;
    status_pembayaran: string;
    waktu_pembayaran: string | null;
    referensi_gateway: string | null;
    id_pesanan: number;
    kode_pesanan: string;
    status_pesanan: string;
    nama_pelanggan: string;
    email: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    pembayaran: {
        data: Pembayaran[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search: string;
        status: string;
    };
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
              dateStyle: 'medium',
              timeStyle: 'short',
          })
        : '-';

const statusLabel: Record<string, string> = {
    menunggu: 'Menunggu',
    berhasil: 'Berhasil',
    gagal: 'Gagal',
    kadaluarsa: 'Kadaluarsa',
};

const statusStyle: Record<string, string> = {
    menunggu: 'bg-amber-50 text-amber-700 ring-amber-200',
    berhasil: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    gagal: 'bg-red-50 text-red-700 ring-red-200',
    kadaluarsa: 'bg-gray-100 text-gray-600 ring-gray-200',
};

export default function PembayaranIndex({ pembayaran, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();

        router.get(
            '/admin/pembayaran',
            { search, status },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleReset = () => {
        setSearch('');
        setStatus('');

        router.get(
            '/admin/pembayaran',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    return (
        <>
            <Head title="Manajemen Pembayaran" />

            <div className="min-h-full space-y-6 bg-gray-50 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                            <Wallet size={16} />
                            <span>Manajemen</span>
                            <span>/</span>
                            <span className="font-medium text-red-600">
                                Pembayaran
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                            Manajemen Pembayaran
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Pantau dan kelola seluruh transaksi pembayaran
                            pelanggan.
                        </p>
                    </div>

                    <div className="flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
                            <CreditCard size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">
                                Total Transaksi
                            </p>
                            <p className="text-lg font-bold text-gray-900">
                                {pembayaran.total}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Filter */}
                <form
                    onSubmit={handleFilter}
                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6"
                >
                    <div className="mb-5 flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <Search size={19} />
                        </div>
                        <div>
                            <h2 className="font-semibold text-gray-900">
                                Filter Pembayaran
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Cari transaksi berdasarkan kode transaksi,
                                pesanan, atau pelanggan.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="relative">
                            <Search
                                size={18}
                                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari kode transaksi, pesanan, atau pelanggan..."
                                className="w-full rounded-xl border border-gray-200 bg-white py-3 pr-4 pl-11 text-sm text-gray-700 transition outline-none placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-100"
                            />
                        </div>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 transition outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                        >
                            <option value="">Semua Status</option>
                            <option value="menunggu">Menunggu</option>
                            <option value="berhasil">Berhasil</option>
                            <option value="gagal">Gagal</option>
                            <option value="kadaluarsa">Kadaluarsa</option>
                        </select>

                        <div className="flex justify-end gap-2 md:col-span-2">
                            <button
                                type="button"
                                onClick={handleReset}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 text-sm font-medium text-gray-600 transition hover:border-gray-300 hover:bg-gray-50"
                            >
                                <RotateCcw size={15} />
                                Reset
                            </button>

                            <button
                                type="submit"
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.98]"
                            >
                                <Search size={16} />
                                Cari Transaksi
                            </button>
                        </div>
                    </div>
                </form>

                {/* Transaction Table */}
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-5 md:flex-row md:items-center md:justify-between md:px-6">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                                <Receipt size={19} />
                            </div>
                            <div>
                                <h2 className="font-semibold text-gray-900">
                                    Daftar Transaksi
                                </h2>
                                <p className="mt-1 text-xs text-gray-500">
                                    Informasi transaksi pembayaran pelanggan.
                                </p>
                            </div>
                        </div>

                        <span className="w-fit rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-600">
                            {pembayaran.total} transaksi ditemukan
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1150px] text-left text-sm">
                            <thead className="bg-gray-50/80 text-xs tracking-wide text-gray-500 uppercase">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        No.
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Kode Transaksi
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Kode Pesanan
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Pelanggan
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Metode
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Jumlah
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Status
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Waktu Bayar
                                    </th>
                                    <th className="px-5 py-4 text-center font-semibold">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {pembayaran.data.length > 0 ? (
                                    pembayaran.data.map((item, index) => (
                                        <tr
                                            key={item.id_pembayaran}
                                            className="transition-colors hover:bg-red-50/30"
                                        >
                                            <td className="px-5 py-4 text-gray-500">
                                                {(pembayaran.current_page - 1) *
                                                    10 +
                                                    index +
                                                    1}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="font-semibold text-gray-800">
                                                    {item.kode_transaksi ?? '-'}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-semibold text-gray-700">
                                                    {item.kode_pesanan}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                                                        <UserRound size={16} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-medium text-gray-800">
                                                            {
                                                                item.nama_pelanggan
                                                            }
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-gray-500">
                                                            {item.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {item.metode_pembayaran}
                                            </td>

                                            <td className="px-5 py-4 font-semibold text-gray-800">
                                                {formatRupiah(
                                                    Number(
                                                        item.jumlah_pembayaran,
                                                    ),
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
                                                        statusStyle[
                                                            item
                                                                .status_pembayaran
                                                        ] ??
                                                        'bg-gray-100 text-gray-700 ring-gray-200'
                                                    }`}
                                                >
                                                    <span className="size-1.5 rounded-full bg-current" />
                                                    {statusLabel[
                                                        item.status_pembayaran
                                                    ] ?? item.status_pembayaran}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <CalendarDays
                                                        size={15}
                                                        className="shrink-0 text-gray-400"
                                                    />
                                                    <span className="text-xs">
                                                        {formatTanggal(
                                                            item.waktu_pembayaran,
                                                        )}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                <Link
                                                    href={`/admin/pembayaran/${item.id_pembayaran}`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100"
                                                >
                                                    Detail
                                                    <ArrowUpRight size={14} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                                                <CreditCard size={25} />
                                            </div>
                                            <h3 className="mt-4 font-semibold text-gray-800">
                                                Belum Ada Transaksi
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Data pembayaran yang sesuai
                                                belum ditemukan.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col gap-4 border-t border-gray-100 px-5 py-4 md:flex-row md:items-center md:justify-between md:px-6">
                        <p className="text-sm text-gray-500">
                            Menampilkan halaman{' '}
                            <span className="font-semibold text-gray-800">
                                {pembayaran.current_page}
                            </span>{' '}
                            dari{' '}
                            <span className="font-semibold text-gray-800">
                                {pembayaran.last_page}
                            </span>{' '}
                            ({pembayaran.total} transaksi)
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                            {pembayaran.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url ?? '#'}
                                    preserveScroll
                                    className={`inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border px-3 py-2 text-sm transition ${
                                        link.active
                                            ? 'border-red-600 bg-red-600 font-semibold text-white'
                                            : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                                    } ${
                                        !link.url
                                            ? 'pointer-events-none opacity-40'
                                            : ''
                                    }`}
                                >
                                    <span
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

PembayaranIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
