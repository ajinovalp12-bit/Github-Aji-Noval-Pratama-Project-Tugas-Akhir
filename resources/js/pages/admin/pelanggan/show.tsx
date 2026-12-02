import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AdminLayout from '@/layouts/admin_layout';
import {
    ArrowLeft,
    CalendarDays,
    ClipboardList,
    Mail,
    ShoppingBag,
    UserRound,
    Wallet,
    ArrowUpRight,
    Hash,
} from 'lucide-react';

interface Pelanggan {
    id: number;
    name: string;
    email: string;
    created_at: string;
}

interface Pesanan {
    id_pesanan: number;
    kode_pesanan: string;
    tanggal_pesanan: string;
    total_harga: number | string;
    status_pesanan: string;
}

interface Props {
    pelanggan: Pelanggan;
    pesanan: Pesanan[];
}

const statusLabel: Record<string, string> = {
    menunggu_pembayaran: 'Menunggu Pembayaran',
    diproses: 'Diproses',
    dikirim: 'Dikirim',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
};

const statusStyle: Record<string, string> = {
    menunggu_pembayaran: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    diproses: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    dikirim: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
    selesai: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dibatalkan: 'bg-red-50 text-red-700 ring-red-600/20',
};

const formatRupiah = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });

function Show({ pelanggan, pesanan }: Props) {
    const totalTransaksi = pesanan.reduce(
        (total, item) => total + Number(item.total_harga),
        0,
    );

    const inisial = pelanggan.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((kata) => kata.charAt(0).toUpperCase())
        .join('');

    return (
        <>
            <Head title={`Detail Pelanggan - ${pelanggan.name}`} />

            <div className="mx-auto w-full max-w-[1600px] space-y-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                            <Link
                                href="/admin/pelanggan"
                                className="transition hover:text-red-600"
                            >
                                Data Pelanggan
                            </Link>
                            <span>/</span>
                            <span className="font-medium text-gray-700">
                                Detail Pelanggan
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                            Detail Pelanggan
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Informasi akun dan riwayat transaksi pelanggan.
                        </p>
                    </div>

                    <Link
                        href="/admin/pelanggan"
                        className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-gray-300 hover:bg-gray-50"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </Link>
                </div>

                {/* Informasi dan Ringkasan */}
                <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
                    {/* Informasi Pelanggan */}
                    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-2">
                                <UserRound size={18} className="text-red-600" />
                                <h2 className="font-semibold text-gray-900">
                                    Informasi Pelanggan
                                </h2>
                            </div>
                        </div>

                        <div className="p-5 sm:p-6">
                            <div className="mb-6 flex items-center gap-4">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-xl font-bold text-red-600 ring-1 ring-red-100">
                                    {inisial || 'P'}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="truncate text-lg font-bold text-gray-900">
                                        {pelanggan.name}
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Pelanggan CV Cahaya Indo Proteksi
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="rounded-xl bg-gray-50 p-4">
                                    <div className="mb-2 flex items-center gap-2 text-gray-500">
                                        <Mail size={16} />
                                        <span className="text-xs font-medium">
                                            Alamat Email
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold break-all text-gray-800">
                                        {pelanggan.email}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-gray-50 p-4">
                                    <div className="mb-2 flex items-center gap-2 text-gray-500">
                                        <CalendarDays size={16} />
                                        <span className="text-xs font-medium">
                                            Tanggal Terdaftar
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold text-gray-800">
                                        {formatDate(pelanggan.created_at)}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-gray-50 p-4 sm:col-span-2">
                                    <div className="mb-2 flex items-center gap-2 text-gray-500">
                                        <Hash size={16} />
                                        <span className="text-xs font-medium">
                                            ID Pelanggan
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold text-gray-800">
                                        #{pelanggan.id}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Ringkasan Transaksi */}
                    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-2">
                                <ShoppingBag
                                    size={18}
                                    className="text-red-600"
                                />
                                <h2 className="font-semibold text-gray-900">
                                    Ringkasan Transaksi
                                </h2>
                            </div>
                        </div>

                        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                            <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <ClipboardList size={20} />
                                </div>
                                <p className="text-sm font-medium text-gray-500">
                                    Total Pesanan
                                </p>
                                <p className="mt-2 text-3xl font-bold text-gray-900">
                                    {pesanan.length}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Seluruh pesanan pelanggan
                                </p>
                            </div>

                            <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                    <Wallet size={20} />
                                </div>
                                <p className="text-sm font-medium text-gray-500">
                                    Akumulasi Nilai Pesanan
                                </p>
                                <p className="mt-2 text-xl font-bold break-words text-gray-900 sm:text-2xl">
                                    {formatRupiah(totalTransaksi)}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Total nilai seluruh pesanan
                                </p>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Riwayat Pesanan */}
                <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                        <div>
                            <div className="flex items-center gap-2">
                                <ClipboardList
                                    size={18}
                                    className="text-red-600"
                                />
                                <h2 className="font-semibold text-gray-900">
                                    Riwayat Pesanan
                                </h2>
                            </div>
                            <p className="mt-1 text-sm text-gray-500">
                                Daftar pesanan yang pernah dilakukan pelanggan.
                            </p>
                        </div>

                        <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                            {pesanan.length} Pesanan
                        </span>
                    </div>

                    {pesanan.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[800px] text-left text-sm">
                                <thead className="bg-gray-50 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-4">No.</th>
                                        <th className="px-5 py-4">
                                            Kode Pesanan
                                        </th>
                                        <th className="px-5 py-4">Tanggal</th>
                                        <th className="px-5 py-4">Total</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-center">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {pesanan.map((item, index) => (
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
                                            <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                                                {formatDate(
                                                    item.tanggal_pesanan,
                                                )}
                                            </td>
                                            <td className="px-5 py-4 font-semibold whitespace-nowrap text-gray-800">
                                                {formatRupiah(item.total_harga)}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
                                                        statusStyle[
                                                            item.status_pesanan
                                                        ] ??
                                                        'bg-gray-100 text-gray-700 ring-gray-500/20'
                                                    }`}
                                                >
                                                    {statusLabel[
                                                        item.status_pesanan
                                                    ] ?? item.status_pesanan}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <Link
                                                    href={`/admin/pesanan/${item.id_pesanan}`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold whitespace-nowrap text-red-600 transition hover:bg-red-100"
                                                >
                                                    Lihat Pesanan
                                                    <ArrowUpRight size={14} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                                <ShoppingBag size={25} />
                            </div>
                            <h3 className="font-semibold text-gray-800">
                                Belum Ada Pesanan
                            </h3>
                            <p className="mt-1 max-w-sm text-sm text-gray-500">
                                Pelanggan ini belum memiliki riwayat pesanan.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

Show.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default Show;
