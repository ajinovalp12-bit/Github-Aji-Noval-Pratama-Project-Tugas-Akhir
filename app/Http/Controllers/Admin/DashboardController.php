<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $tahun = now()->year;

        $statistik = [
            'total_produk' => DB::table('produk')->count(),
            'total_jasa' => DB::table('jasa')->count(),
            'total_pesanan' => DB::table('pesanan')->count(),
            'total_pembayaran' => DB::table('pembayaran')->count(),
        ];

        // Data grafik penjualan bulanan
        $penjualanBulanan = DB::table('pesanan')
            ->selectRaw('MONTH(tanggal_pesanan) as bulan')
            ->selectRaw('SUM(total_harga) as total')
            ->whereYear('tanggal_pesanan', $tahun)
            ->whereIn('status_pesanan', ['diproses', 'selesai'])
            ->groupByRaw('MONTH(tanggal_pesanan)')
            ->get()
            ->keyBy('bulan');

        $dataGrafik = [];

        for ($bulan = 1; $bulan <= 12; $bulan++) {
            $dataGrafik[] = (float) ($penjualanBulanan[$bulan]->total ?? 0);
        }

        // Mengambil lima pesanan terbaru
        $pesananTerbaru = DB::table('pesanan')
            ->join('users', 'pesanan.id_pengguna', '=', 'users.id')
            ->select(
                'pesanan.id_pesanan',
                'pesanan.kode_pesanan',
                'pesanan.tanggal_pesanan',
                'pesanan.total_harga',
                'pesanan.status_pesanan',
                'users.name as nama_pelanggan'
            )
            ->orderByDesc('pesanan.tanggal_pesanan')
            ->limit(5)
            ->get();

        $recentOrders = $pesananTerbaru->map(function ($pesanan) {
            $detail = DB::table('detail_pesanan')
                ->leftJoin(
                    'produk',
                    'detail_pesanan.id_produk',
                    '=',
                    'produk.id_produk'
                )
                ->leftJoin(
                    'jasa',
                    'detail_pesanan.id_jasa',
                    '=',
                    'jasa.id_jasa'
                )
                ->where('detail_pesanan.id_pesanan', $pesanan->id_pesanan)
                ->selectRaw(
                    'GROUP_CONCAT(DISTINCT COALESCE(produk.nama_produk, jasa.nama_jasa) SEPARATOR ", ") as daftar_item'
                )
                ->first();

            return [
                'id' => $pesanan->id_pesanan,
                'kode_pesanan' => $pesanan->kode_pesanan,
                'pelanggan' => $pesanan->nama_pelanggan,
                'produk_jasa' => $detail->daftar_item ?? '-',
                'tanggal' => date(
                    'd-m-Y',
                    strtotime($pesanan->tanggal_pesanan)
                ),
                'total' => (float) $pesanan->total_harga,
                'status' => $pesanan->status_pesanan,
            ];
        });

        return Inertia::render('admin/dashboard', [
            'statistik' => $statistik,
            'dataGrafik' => $dataGrafik,
            'recentOrders' => $recentOrders,
        ]);
    }
}
