import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin_layout';
import {
    Users,
    Search,
    RotateCcw,
    UserRound,
    Mail,
    CalendarDays,
    ArrowUpRight,
} from 'lucide-react';

interface Pelanggan {
    id: number;
    name: string;
    email: string;
    created_at: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedData {
    data: Pelanggan[];
    current_page: number;
    last_page: number;
    links: PaginationLink[];
    total: number;
    from: number | null;
    to: number | null;
}

interface Props {
    pelanggan: PaginatedData;
    filters: {
        search: string;
    };
}

function Index({ pelanggan, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();

        router.get(
            '/admin/pelanggan',
            { search },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleReset = () => {
        setSearch('');
        router.get(
            '/admin/pelanggan',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });

    const getInitial = (name: string) =>
        name.trim().charAt(0).toUpperCase() || '?';

    return (
        <>
            <Head title="Data Pelanggan" />

            <div className="min-w-0 space-y-6 bg-gray-50 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                            <Users size={16} />
                            <span>Manajemen</span>
                            <span>/</span>
                            <span className="font-medium text-red-600">
                                Pelanggan
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                            Data Pelanggan
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Lihat informasi dan riwayat pelanggan yang
                            terdaftar.
                        </p>
                    </div>

                    <div className="flex w-fit items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <Users size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">
                                Total Pelanggan
                            </p>
                            <p className="text-lg font-bold text-gray-900">
                                {pelanggan.total}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <Search size={19} />
                        </div>
                        <div>
                            <h2 className="font-semibold text-gray-900">
                                Cari Pelanggan
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                Temukan pelanggan berdasarkan nama atau email.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSearch}>
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative min-w-0 flex-1">
                                <Search
                                    size={18}
                                    className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama atau email pelanggan..."
                                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pr-4 pl-11 text-sm text-gray-700 transition outline-none placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-100"
                                />
                            </div>

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-gray-600 transition hover:border-gray-300 hover:bg-gray-50"
                                >
                                    <RotateCcw size={15} />
                                    Reset
                                </button>

                                <button
                                    type="submit"
                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.98]"
                                >
                                    <Search size={16} />
                                    Cari
                                </button>
                            </div>
                        </div>
                    </form>
                </section>

                {/* Customer Table */}
                <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-5 md:flex-row md:items-center md:justify-between md:px-6">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                                <UserRound size={19} />
                            </div>
                            <div>
                                <h2 className="font-semibold text-gray-900">
                                    Daftar Pelanggan
                                </h2>
                                <p className="mt-1 text-xs text-gray-500">
                                    Informasi akun pelanggan yang terdaftar.
                                </p>
                            </div>
                        </div>

                        <span className="w-fit rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-600">
                            {pelanggan.total} pelanggan ditemukan
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left text-sm">
                            <thead className="bg-gray-50/80 text-xs tracking-wide text-gray-500 uppercase">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        No.
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Nama Pelanggan
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Email
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Tanggal Daftar
                                    </th>
                                    <th className="px-5 py-4 text-center font-semibold">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {pelanggan.data.length > 0 ? (
                                    pelanggan.data.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors hover:bg-red-50/30"
                                        >
                                            <td className="px-5 py-4 text-gray-500">
                                                {(pelanggan.current_page - 1) *
                                                    10 +
                                                    index +
                                                    1}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-red-600">
                                                        {getInitial(item.name)}
                                                    </div>
                                                    <span className="font-semibold text-gray-800">
                                                        {item.name}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Mail
                                                        size={15}
                                                        className="shrink-0 text-gray-400"
                                                    />
                                                    {item.email}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <CalendarDays
                                                        size={15}
                                                        className="shrink-0 text-gray-400"
                                                    />
                                                    {formatDate(
                                                        item.created_at,
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                <Link
                                                    href={`/admin/pelanggan/${item.id}`}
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
                                            colSpan={5}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                                                <Users size={25} />
                                            </div>
                                            <h3 className="mt-4 font-semibold text-gray-800">
                                                Belum Ada Data Pelanggan
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Data pelanggan yang sesuai belum
                                                ditemukan.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pelanggan.last_page > 1 && (
                        <div className="flex flex-col gap-4 border-t border-gray-100 px-5 py-4 md:flex-row md:items-center md:justify-between md:px-6">
                            <p className="text-sm text-gray-500">
                                Menampilkan{' '}
                                <span className="font-semibold text-gray-800">
                                    {pelanggan.from ?? 0}–{pelanggan.to ?? 0}
                                </span>{' '}
                                dari{' '}
                                <span className="font-semibold text-gray-800">
                                    {pelanggan.total}
                                </span>{' '}
                                pelanggan
                            </p>

                            <div className="flex flex-wrap gap-1.5">
                                {pelanggan.links.map((link, index) => (
                                    <button
                                        key={index}
                                        disabled={!link.url}
                                        onClick={() => {
                                            if (link.url) {
                                                router.visit(link.url, {
                                                    preserveScroll: true,
                                                    preserveState: true,
                                                });
                                            }
                                        }}
                                        className={`inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border px-3 py-2 text-sm transition ${
                                            link.active
                                                ? 'border-red-600 bg-red-600 font-semibold text-white'
                                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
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
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

Index.layout = (page: React.ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default Index;
