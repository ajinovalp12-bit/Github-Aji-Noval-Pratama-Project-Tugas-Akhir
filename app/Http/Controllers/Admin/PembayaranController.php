<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PembayaranController extends Controller
{
    // Menampilkan daftar pembayaran
    public function index(Request $request): Response
    {
        $query = DB::table('pembayaran')
            ->join(
                'pesanan',
                'pembayaran.id_pesanan',
                '=',
                'pesanan.id_pesanan'
            )
            ->join(
                'users',
                'pesanan.id_pengguna',
                '=',
                'users.id'
            )
            ->select(
                'pembayaran.id_pembayaran',
                'pembayaran.kode_transaksi',
                'pembayaran.metode_pembayaran',
                'pembayaran.jumlah_pembayaran',
                'pembayaran.status_pembayaran',
                'pembayaran.waktu_pembayaran',
                'pembayaran.referensi_gateway',
                'pesanan.id_pesanan',
                'pesanan.kode_pesanan',
                'pesanan.status_pesanan',
                'users.name as nama_pelanggan',
                'users.email'
            );

        // Pencarian transaksi, pesanan, atau pelanggan
        if ($request->filled('search')) {
            $search = $request->input('search');

            $query->where(function ($q) use ($search) {
                $q->where('pembayaran.kode_transaksi', 'like', "%{$search}%")
                    ->orWhere('pesanan.kode_pesanan', 'like', "%{$search}%")
                    ->orWhere('users.name', 'like', "%{$search}%")
                    ->orWhere('users.email', 'like', "%{$search}%");
            });
        }

        // Filter status pembayaran
        if ($request->filled('status')) {
            $query->where(
                'pembayaran.status_pembayaran',
                $request->input('status')
            );
        }

        $pembayaran = $query
            ->orderByDesc('pembayaran.created_at')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/pembayaran/index', [
            'pembayaran' => $pembayaran,
            'filters' => [
                'search' => $request->input('search', ''),
                'status' => $request->input('status', ''),
            ],
        ]);
    }

    // Melihat detail pembayaran
    public function show(int $id): Response|RedirectResponse
    {
        $pembayaran = DB::table('pembayaran')
            ->join(
                'pesanan',
                'pembayaran.id_pesanan',
                '=',
                'pesanan.id_pesanan'
            )
            ->join(
                'users',
                'pesanan.id_pengguna',
                '=',
                'users.id'
            )
            ->where('pembayaran.id_pembayaran', $id)
            ->select(
                'pembayaran.*',
                'pesanan.kode_pesanan',
                'pesanan.total_harga',
                'pesanan.status_pesanan',
                'pesanan.tanggal_pesanan',
                'users.name as nama_pelanggan',
                'users.email'
            )
            ->first();

        if (! $pembayaran) {
            return redirect()->route('admin.pembayaran.index')
                ->with('error', 'Data pembayaran tidak ditemukan.');
        }

        return Inertia::render('admin/pembayaran/show', [
            'pembayaran' => $pembayaran,
        ]);
    }
}
