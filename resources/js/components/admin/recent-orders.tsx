
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

interface Order {
    id: number;
    kode_pesanan: string;
    pelanggan: string;
    produk_jasa: string;
    tanggal: string;
    total: number;
    status: string;
}

interface RecentOrdersProps {
    recentOrders: Order[];
}

export default function RecentOrders({
    recentOrders,
}: RecentOrdersProps) {
    const formatRupiah = (value: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(value);

    const formatStatus = (status: string) =>
        status.replaceAll('_', ' ');

    const statusColor = (status: string) => {
        switch (status) {
            case 'selesai':
                return 'bg-green-50 text-green-700';
            case 'diproses':
                return 'bg-blue-50 text-blue-700';
            case 'menunggu_pembayaran':
                return 'bg-yellow-50 text-yellow-700';
            case 'dibatalkan':
                return 'bg-red-50 text-red-700';
            default:
                return 'bg-gray-100 text-gray-600';
        }
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pt-5 pb-3 shadow-sm sm:px-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                        Pesanan Terbaru
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Daftar transaksi terbaru pelanggan
                    </p>
                </div>
            </div>

            <div className="w-full overflow-x-auto">
                <div className="min-w-[850px]">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Kode Pesanan</TableHead>
                                <TableHead>Pelanggan</TableHead>
                                <TableHead>Produk / Jasa</TableHead>
                                <TableHead>Tanggal</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {recentOrders.length > 0 ? (
                                recentOrders.map((order) => (
                                    <TableRow key={order.id}>
                                        <TableCell className="font-medium text-gray-800">
                                            {order.kode_pesanan}
                                        </TableCell>
                                        <TableCell>
                                            {order.pelanggan}
                                        </TableCell>
                                        <TableCell>
                                            {order.produk_jasa}
                                        </TableCell>
                                        <TableCell>
                                            {order.tanggal}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {formatRupiah(order.total)}
                                        </TableCell>
                                        <TableCell>
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${statusColor(order.status)}`}
                                            >
                                                {formatStatus(order.status)}
                                            </span>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="py-8 text-center text-gray-500"
                                    >
                                        Belum ada pesanan.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
