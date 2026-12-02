import { Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin_layout';
import MonthlySalesChart from '@/components/admin/monthly-sales-chart';
import RecentOrders from '@/components/admin/recent-orders';
import {
    Package,
    Wrench,
    ShoppingCart,
    CreditCard,
    ShieldCheck,
    ArrowUpRight,
} from 'lucide-react';

interface Statistik {
    total_produk: number;
    total_jasa: number;
    total_pesanan: number;
    total_pembayaran: number;
}

interface Order {
    id: number;
    kode_pesanan: string;
    pelanggan: string;
    produk_jasa: string;
    tanggal: string;
    total: number;
    status: string;
}

interface AdminDashboardProps {
    statistik: Statistik;
    dataGrafik: number[];
    recentOrders: Order[];
}

function AdminDashboard({
    statistik,
    dataGrafik,
    recentOrders,
}: AdminDashboardProps) {
    const cards = [
        {
            title: 'Total Produk',
            value: statistik.total_produk,
            description: 'Produk dalam katalog',
            icon: Package,
            iconStyle: 'bg-blue-50 text-blue-600',
            accent: 'bg-blue-500',
        },
        {
            title: 'Total Jasa',
            value: statistik.total_jasa,
            description: 'Layanan tersedia',
            icon: Wrench,
            iconStyle: 'bg-orange-50 text-orange-600',
            accent: 'bg-orange-500',
        },
        {
            title: 'Total Pesanan',
            value: statistik.total_pesanan,
            description: 'Transaksi tercatat',
            icon: ShoppingCart,
            iconStyle: 'bg-purple-50 text-purple-600',
            accent: 'bg-purple-500',
        },
        {
            title: 'Total Pembayaran',
            value: statistik.total_pembayaran,
            description: 'Data pembayaran',
            icon: CreditCard,
            iconStyle: 'bg-red-50 text-red-600',
            accent: 'bg-red-600',
        },
    ];

    return (
        <>
            <Head title="Dashboard Admin" />

            <div className="min-h-screen space-y-8 bg-gray-50/70">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2">
                            <span className="h-1.5 w-7 rounded-full bg-red-600" />
                            <span className="text-xs font-bold tracking-[0.18em] text-red-600 uppercase">
                                Panel Administrasi
                            </span>
                        </div>

                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                            Dashboard Admin
                        </h2>

                        <p className="mt-2 text-sm text-gray-500 sm:text-base">
                            Selamat datang di panel pengelolaan CV Cahaya Indo
                            Proteksi.
                        </p>
                    </div>

                    <div className="flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 shadow-sm">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50">
                            <ShieldCheck size={18} className="text-red-600" />
                        </span>
                        <div>
                            <p className="text-xs font-medium text-gray-400">
                                Status Sistem
                            </p>
                            <p className="text-sm font-semibold text-gray-700">
                                Panel Admin
                            </p>
                        </div>
                    </div>
                </div>

                {/* Statistik */}
                <section>
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-bold text-gray-800">
                                Ringkasan Statistik
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Ikhtisar data pengelolaan toko
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {cards.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md sm:p-6"
                                >
                                    <div
                                        className={`absolute inset-x-0 top-0 h-1 ${item.accent}`}
                                    />

                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">
                                                {item.title}
                                            </p>

                                            <h3 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
                                                {item.value.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </h3>
                                        </div>

                                        <div
                                            className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.iconStyle}`}
                                        >
                                            <Icon size={23} strokeWidth={1.8} />
                                        </div>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                                        <p className="text-xs text-gray-400">
                                            {item.description}
                                        </p>

                                        <ArrowUpRight
                                            size={17}
                                            className="text-gray-300 transition-colors group-hover:text-red-600"
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Grafik Penjualan */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <MonthlySalesChart dataGrafik={dataGrafik} />
                </section>

                {/* Pesanan Terbaru */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <RecentOrders recentOrders={recentOrders} />
                </section>

                {/* Informasi Admin */}
                <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-700 to-red-600 p-6 shadow-sm sm:p-8">
                    <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                            <ShieldCheck size={30} className="text-white" />
                        </div>

                        <div>
                            <h3 className="text-lg font-bold text-white sm:text-xl">
                                Selamat Bekerja, Admin!
                            </h3>
                            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-red-100">
                                Kelola produk alat keselamatan, layanan jasa,
                                pesanan pelanggan, dan pembayaran CV Cahaya Indo
                                Proteksi melalui satu panel administrasi.
                            </p>
                        </div>
                    </div>

                    <div className="pointer-events-none absolute -top-20 -right-12 h-64 w-64 rounded-full border-[30px] border-white/10" />
                    <div className="pointer-events-none absolute right-32 -bottom-24 h-48 w-48 rounded-full bg-white/5" />
                </section>
            </div>
        </>
    );
}

AdminDashboard.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);

export default AdminDashboard;
