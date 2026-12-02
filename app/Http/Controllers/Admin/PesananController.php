<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PesananController extends Controller
{
    // Menampilkan daftar pesanan
    public function index(): Response
    {
        $pesanan = DB::table('pesanan')
            ->join('users', 'pesanan.id_pengguna', '=', 'users.id')
            ->select(
                'pesanan.id_pesanan',
                'pesanan.kode_pesanan',
                'pesanan.tanggal_pesanan',
                'pesanan.total_harga',
                'pesanan.nomor_telepon',
                'pesanan.status_pesanan',
                'users.name as nama_pelanggan',
                'users.email'
            )
            ->orderByDesc('pesanan.created_at')
            ->get();

        return Inertia::render('admin/pesanan/index', [
            'pesanan' => $pesanan,
        ]);
    }

    // Melihat detail pesanan
    public function show(int $id): Response|RedirectResponse
    {
        $pesanan = DB::table('pesanan')
            ->join('users', 'pesanan.id_pengguna', '=', 'users.id')
            ->where('pesanan.id_pesanan', $id)
            ->select(
                'pesanan.*',
                'users.name as nama_pelanggan',
                'users.email'
            )
            ->first();

        if (! $pesanan) {
            return redirect()->route('admin.pesanan.index')
                ->with('error', 'Pesanan tidak ditemukan.');
        }

        $detail = DB::table('detail_pesanan')
            ->leftJoin('produk', 'detail_pesanan.id_produk', '=', 'produk.id_produk')
            ->leftJoin('jasa', 'detail_pesanan.id_jasa', '=', 'jasa.id_jasa')
            ->where('detail_pesanan.id_pesanan', $id)
            ->select(
                'detail_pesanan.*',
                DB::raw("
                    CASE
                        WHEN detail_pesanan.jenis_item = 'produk'
                        THEN COALESCE(detail_pesanan.nama_item, produk.nama_produk)
                        ELSE NULL
                    END as nama_produk
                "),
                DB::raw("
                    CASE
                        WHEN detail_pesanan.jenis_item = 'jasa'
                        THEN COALESCE(detail_pesanan.nama_item, jasa.nama_jasa)
                        ELSE NULL
                    END as nama_jasa
                ")
            )
            ->get();

        $pembayaran = DB::table('pembayaran')
            ->where('id_pesanan', $id)
            ->get();

        $riwayat = DB::table('riwayat_status_pesanan')
            ->leftJoin('users', 'riwayat_status_pesanan.id_pengguna', '=', 'users.id')
            ->where('riwayat_status_pesanan.id_pesanan', $id)
            ->select(
                'riwayat_status_pesanan.*',
                'users.name as nama_pengguna'
            )
            ->orderByDesc('riwayat_status_pesanan.created_at')
            ->get();

        return Inertia::render('admin/pesanan/show', [
            'pesanan' => $pesanan,
            'detail' => $detail,
            'pembayaran' => $pembayaran,
            'riwayat' => $riwayat,
        ]);
    }

    // Mengubah status pesanan
    public function updateStatus(Request $request, int $id): RedirectResponse
    {
        $pesanan = DB::table('pesanan')
            ->where('id_pesanan', $id)
            ->first();

        if (! $pesanan) {
            return redirect()->route('admin.pesanan.index')
                ->with('error', 'Pesanan tidak ditemukan.');
        }

        $validated = $request->validate([
            'status_pesanan' => ['required', 'in:selesai'],
        ]);

        if ($pesanan->status_pesanan !== 'diproses') {
            return back()->with(
                'error',
                'Hanya pesanan yang sedang diproses yang dapat diselesaikan.'
            );
        }

        $pembayaranBerhasil = DB::table('pembayaran')
            ->where('id_pesanan', $id)
            ->where('status_pembayaran', 'berhasil')
            ->exists();

        if (! $pembayaranBerhasil) {
            return back()->with(
                'error',
                'Pesanan belum memiliki pembayaran berhasil.'
            );
        }

        DB::transaction(function () use ($pesanan, $validated) {
            DB::table('pesanan')
                ->where('id_pesanan', $pesanan->id_pesanan)
                ->update([
                    'status_pesanan' => $validated['status_pesanan'],
                    'updated_at' => now(),
                ]);

            DB::table('riwayat_status_pesanan')->insert([
                'id_pesanan' => $pesanan->id_pesanan,
                'id_pengguna' => auth()->id(),
                'status_sebelumnya' => $pesanan->status_pesanan,
                'status_baru' => $validated['status_pesanan'],
                'keterangan' => 'Pesanan diselesaikan oleh admin.',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        return redirect()->route('admin.pesanan.index')
            ->with('success', 'Pesanan berhasil diselesaikan.');
    }

    // Menghapus pesanan
    public function destroy(int $id): RedirectResponse
    {
        $pesanan = DB::table('pesanan')
            ->where('id_pesanan', $id)
            ->first();

        if (! $pesanan) {
            return redirect()->route('admin.pesanan.index')
                ->with('error', 'Pesanan tidak ditemukan.');
        }

        return redirect()->route('admin.pesanan.index')
            ->with(
                'error',
                'Pesanan tidak dapat dihapus karena merupakan bagian dari riwayat transaksi.'
            );
    }
}
