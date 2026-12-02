import { useMemo, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin_layout';
import {
    ClipboardList,
    Clock3,
    PackageCheck,
    CheckCircle2,
    Search,
    Eye,
    ShoppingBag,
    Filter,
} from 'lucide-react';

interface Pesanan {
    id_pesanan: number;
    kode_pesanan: string;
    tanggal_pesanan: string;
    total_harga: number;
    nomor_telepon: string;
    status_pesanan: string;
    nama_pelanggan: string;
    email: string;
}

interface Props {
    pesanan: Pesanan[];
}

const formatRupiah = (angka: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(angka);

const formatTanggal = (tanggal: string) =>
    new Date(tanggal).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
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

const statusOptions = [
    { value: 'semua', label: 'Semua Status' },
    { value: 'menunggu_pembayaran', label: 'Menunggu Pembayaran' },
    { value: 'diproses', label: 'Diproses' },
    { value: 'selesai', label: 'Selesai' },
    { value: 'dibatalkan', label: 'Dibatalkan' },
    { value: 'perlu_penanganan', label: 'Perlu Penanganan' },
];

export default function PesananIndex({ pesanan }: Props) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('semua');

    const stats = useMemo(
        () => [
            {
                label: 'Total Pesanan',
                value: pesanan.length,
                description: 'Seluruh pesanan pelanggan',
                icon: ClipboardList,
                iconStyle: 'bg-blue-50 text-blue-600',
            },
            {
                label: 'Menunggu Pembayaran',
                value: pesanan.filter(
                    (item) => item.status_pesanan === 'menunggu_pembayaran',
                ).length,
                description: 'Menunggu konfirmasi pembayaran',
                icon: Clock3,
                iconStyle: 'bg-amber-50 text-amber-600',
            },
            {
                label: 'Sedang Diproses',
                value: pesanan.filter(
                    (item) => item.status_pesanan === 'diproses',
                ).length,
                description: 'Pesanan dalam pengerjaan',
                icon: PackageCheck,
                iconStyle: 'bg-blue-50 text-blue-600',
            },
            {
                label: 'Pesanan Selesai',
                value: pesanan.filter(
                    (item) => item.status_pesanan === 'selesai',
                ).length,
                description: 'Pesanan telah diselesaikan',
                icon: CheckCircle2,
                iconStyle: 'bg-green-50 text-green-600',
            },
        ],
        [pesanan],
    );

    const filteredPesanan = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        return pesanan.filter((item) => {
            const cocokPencarian =
                item.kode_pesanan.toLowerCase().includes(keyword) ||
                item.nama_pelanggan.toLowerCase().includes(keyword) ||
                item.email.toLowerCase().includes(keyword);

            const cocokStatus =
                statusFilter === 'semua' ||
                item.status_pesanan === statusFilter;

            return cocokPencarian && cocokStatus;
        });
    }, [pesanan, search, statusFilter]);

    return (
        <>
            <Head title="Manajemen Pesanan" />

            <div className="min-h-full space-y-6 bg-gray-50 p-4 md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">
                            <ShoppingBag size={16} />
                            <span>Manajemen Transaksi</span>
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                            Manajemen Pesanan
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Pantau dan kelola pesanan produk serta jasa
                            pelanggan.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.label}
                                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">
                                            {stat.label}
                                        </p>
                                        <p className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
                                            {stat.value}
                                        </p>
                                    </div>
                                    <div
                                        className={`rounded-xl p-3 ${stat.iconStyle}`}
                                    >
                                        <Icon size={21} />
                                    </div>
                                </div>
                                <p className="mt-3 text-xs text-gray-400">
                                    {stat.description}
                                </p>
                            </div>
                        );
                    })}
                </div>

                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Daftar Pesanan
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Menampilkan {filteredPesanan.length} dari{' '}
                                    {pesanan.length} pesanan.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <div className="relative sm:w-80">
                                    <Search
                                        size={18}
                                        className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Cari kode atau pelanggan..."
                                        className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pr-4 pl-10 text-sm text-gray-700 transition outline-none placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-100"
                                    />
                                </div>

                                <div className="relative sm:w-56">
                                    <Filter
                                        size={16}
                                        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
                                    />
                                    <select
                                        value={statusFilter}
                                        onChange={(e) =>
                                            setStatusFilter(e.target.value)
                                        }
                                        className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pr-4 pl-9 text-sm text-gray-700 transition outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                                    >
                                        {statusOptions.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm">
                            <thead className="bg-gray-50/80 text-xs tracking-wide text-gray-500 uppercase">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        No.
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Kode Pesanan
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Pelanggan
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Tanggal
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Total
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Status
                                    </th>
                                    <th className="px-5 py-4 text-center font-semibold">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {filteredPesanan.length > 0 ? (
                                    filteredPesanan.map((item, index) => (
                                        <tr
                                            key={item.id_pesanan}
                                            className="transition-colors hover:bg-gray-50/80"
                                        >
                                            <td className="px-5 py-4 text-gray-500">
                                                {index + 1}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="font-semibold text-gray-800">
                                                    {item.kode_pesanan}
                                                </span>
                                                <p className="mt-1 text-xs text-gray-400">
                                                    ID #{item.id_pesanan}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-medium text-gray-800">
                                                    {item.nama_pelanggan}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    {item.email}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                                                {formatTanggal(
                                                    item.tanggal_pesanan,
                                                )}
                                            </td>

                                            <td className="px-5 py-4 font-semibold whitespace-nowrap text-gray-800">
                                                {formatRupiah(
                                                    Number(item.total_harga),
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${
                                                        statusStyle[
                                                            item.status_pesanan
                                                        ] ??
                                                        'bg-gray-100 text-gray-700 ring-gray-200'
                                                    }`}
                                                >
                                                    <span className="mr-1.5">
                                                        ●
                                                    </span>
                                                    {statusLabel[
                                                        item.status_pesanan
                                                    ] ?? item.status_pesanan}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                <Link
                                                    href={`/admin/pesanan/${item.id_pesanan}`}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100"
                                                >
                                                    <Eye size={15} />
                                                    Detail
                                                </Link>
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
                                                <div className="mb-3 rounded-full bg-gray-100 p-4">
                                                    <ClipboardList
                                                        size={25}
                                                        className="text-gray-400"
                                                    />
                                                </div>
                                                <p className="font-medium text-gray-700">
                                                    Pesanan tidak ditemukan
                                                </p>
                                                <p className="mt-1 text-sm text-gray-400">
                                                    Coba ubah kata kunci atau
                                                    filter status.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="border-t border-gray-100 bg-gray-50/50 px-5 py-3">
                        <p className="text-xs text-gray-400">
                            Menampilkan {filteredPesanan.length} data pesanan.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

PesananIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
