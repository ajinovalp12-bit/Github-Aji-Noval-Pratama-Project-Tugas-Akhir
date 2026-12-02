<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class LaporanController extends Controller
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'tanggal_mulai' => ['nullable', 'date'],
            'tanggal_akhir' => [
                'nullable',
                'date',
                'after_or_equal:tanggal_mulai',
            ],
        ]);

        $tanggalMulai = $validated['tanggal_mulai']
            ?? now()->startOfMonth()->toDateString();

        $tanggalAkhir = $validated['tanggal_akhir']
            ?? now()->toDateString();

        // Ringkasan pesanan
        $pesananQuery = DB::table('pesanan')
            ->whereDate('tanggal_pesanan', '>=', $tanggalMulai)
            ->whereDate('tanggal_pesanan', '<=', $tanggalAkhir);

        $totalPesanan = (clone $pesananQuery)->count();

        $pesananDiproses = (clone $pesananQuery)
            ->where('status_pesanan', 'diproses')
            ->count();

        $pesananSelesai = (clone $pesananQuery)
            ->where('status_pesanan', 'selesai')
            ->count();

        $pesananDibatalkan = (clone $pesananQuery)
            ->where('status_pesanan', 'dibatalkan')
            ->count();

        $menungguPembayaran = (clone $pesananQuery)
            ->where('status_pesanan', 'menunggu_pembayaran')
            ->count();

        // Ringkasan pembayaran
        $pembayaranQuery = DB::table('pembayaran')
            ->join('pesanan', 'pembayaran.id_pesanan', '=', 'pesanan.id_pesanan')
            ->whereDate('pesanan.tanggal_pesanan', '>=', $tanggalMulai)
            ->whereDate('pesanan.tanggal_pesanan', '<=', $tanggalAkhir);

        $totalPendapatan = (clone $pembayaranQuery)
            ->where('pembayaran.status_pembayaran', 'berhasil')
            ->sum('pembayaran.jumlah_pembayaran');

        $totalPembayaranBerhasil = (clone $pembayaranQuery)
            ->where('pembayaran.status_pembayaran', 'berhasil')
            ->count();

        $totalPembayaranMenunggu = (clone $pembayaranQuery)
            ->where('pembayaran.status_pembayaran', 'menunggu')
            ->count();

        $totalPembayaranGagal = (clone $pembayaranQuery)
            ->whereIn('pembayaran.status_pembayaran', ['gagal', 'kadaluarsa'])
            ->count();

        // Rincian transaksi pembayaran
        $transaksi = (clone $pembayaranQuery)
            ->join('users', 'pesanan.id_pengguna', '=', 'users.id')
            ->select(
                'pembayaran.id_pembayaran',
                'pembayaran.kode_transaksi',
                'pembayaran.metode_pembayaran',
                'pembayaran.jumlah_pembayaran',
                'pembayaran.status_pembayaran',
                'pembayaran.waktu_pembayaran',
                'pesanan.id_pesanan',
                'pesanan.kode_pesanan',
                'pesanan.tanggal_pesanan',
                'users.name as nama_pelanggan'
            )
            ->orderByDesc('pesanan.tanggal_pesanan')
            ->paginate(10)
            ->withQueryString();

        // Rincian pesanan
        $daftarPesanan = (clone $pesananQuery)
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
            ->limit(100)
            ->get();

        return Inertia::render('admin/laporan/index', [
            'filters' => [
                'tanggal_mulai' => $tanggalMulai,
                'tanggal_akhir' => $tanggalAkhir,
            ],
            'ringkasan' => [
                'total_pesanan' => $totalPesanan,
                'pesanan_diproses' => $pesananDiproses,
                'pesanan_selesai' => $pesananSelesai,
                'pesanan_dibatalkan' => $pesananDibatalkan,
                'menunggu_pembayaran' => $menungguPembayaran,
                'total_pendapatan' => (float) $totalPendapatan,
                'pembayaran_berhasil' => $totalPembayaranBerhasil,
                'pembayaran_menunggu' => $totalPembayaranMenunggu,
                'pembayaran_gagal' => $totalPembayaranGagal,
            ],
            'transaksi' => $transaksi,
            'daftarPesanan' => $daftarPesanan,
        ]);
    }
}
