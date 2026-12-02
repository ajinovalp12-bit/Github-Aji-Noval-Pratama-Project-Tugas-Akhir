<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Services\MidtransService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class PesananController extends Controller
{
    private function pastikanPelanggan(): void
    {
        abort_unless(
            auth()->check() && auth()->user()->role === 'pelanggan',
            403
        );
    }

    // Menampilkan riwayat pesanan pelanggan.
    public function index(): Response
    {
        $this->pastikanPelanggan();

        $pesanan = DB::table('pesanan')
            ->leftJoin(
                'pembayaran',
                'pesanan.id_pesanan',
                '=',
                'pembayaran.id_pesanan'
            )
            ->where('pesanan.id_pengguna', auth()->id())
            ->select(
                'pesanan.id_pesanan',
                'pesanan.kode_pesanan',
                'pesanan.tanggal_pesanan',
                'pesanan.total_harga',
                'pesanan.status_pesanan',
                'pembayaran.status_pembayaran',
                'pembayaran.metode_pembayaran'
            )
            ->orderByDesc('pesanan.tanggal_pesanan')
            ->get();

        return Inertia::render('customer/pesanan/index', [
            'pesanan' => $pesanan,
        ]);
    }

    // Menampilkan detail pesanan pelanggan.
    public function show(int $id): Response
    {
        $this->pastikanPelanggan();

        $pesanan = DB::table('pesanan')
            ->leftJoin(
                'users',
                'pesanan.id_pengguna',
                '=',
                'users.id'
            )
            ->where('pesanan.id_pesanan', $id)
            ->where('pesanan.id_pengguna', auth()->id())
            ->select(
                'pesanan.*',
                'users.name as nama_pelanggan',
                'users.email'
            )
            ->first();

        abort_if(! $pesanan, 404);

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
            ->latest('id_pembayaran')
            ->first();

        $riwayat = DB::table('riwayat_status_pesanan')
            ->where('id_pesanan', $id)
            ->orderBy('created_at')
            ->get();

        return Inertia::render('customer/pesanan/show', [
            'pesanan' => $pesanan,
            'detail' => $detail,
            'pembayaran' => $pembayaran,
            'riwayat' => $riwayat,
        ]);
    }

    // Menampilkan invoice pesanan.
    public function invoice(int $id): Response
    {
        $this->pastikanPelanggan();

        $pesanan = DB::table('pesanan')
            ->leftJoin(
                'users',
                'pesanan.id_pengguna',
                '=',
                'users.id'
            )
            ->where('pesanan.id_pesanan', $id)
            ->where('pesanan.id_pengguna', auth()->id())
            ->select(
                'pesanan.*',
                'users.name as nama_pelanggan',
                'users.email'
            )
            ->first();

        abort_if(! $pesanan, 404);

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
            ->latest('id_pembayaran')
            ->first();

        return Inertia::render('customer/pesanan/invoice', [
            'pesanan' => $pesanan,
            'detail' => $detail,
            'pembayaran' => $pembayaran,
        ]);
    }

    // Membatalkan pesanan yang belum dibayar.
    public function batalkan(int $id, MidtransService $midtrans): RedirectResponse
    {
        $this->pastikanPelanggan();

        // Pastikan pesanan benar-benar milik pelanggan.
        $pesananAwal = DB::table('pesanan')
            ->where('id_pesanan', $id)
            ->where('id_pengguna', auth()->id())
            ->first();

        abort_if(! $pesananAwal, 404);

        if ($pesananAwal->status_pesanan !== 'menunggu_pembayaran') {
            return back()->with(
                'error',
                'Pesanan tidak dapat dibatalkan karena statusnya sudah berubah.'
            );
        }

        // Ambil pembayaran terbaru.
        $pembayaranAwal = DB::table('pembayaran')
            ->where('id_pesanan', $id)
            ->latest('id_pembayaran')
            ->first();

        if (! $pembayaranAwal) {
            return back()->with(
                'error',
                'Data pembayaran tidak ditemukan.'
            );
        }

        if ($pembayaranAwal->status_pembayaran !== 'menunggu') {
            return back()->with(
                'error',
                'Pembayaran sudah diproses. Pesanan tidak dapat dibatalkan.'
            );
        }

        if (! $pembayaranAwal->kode_transaksi) {
            return back()->with(
                'error',
                'Kode transaksi Midtrans tidak ditemukan.'
            );
        }

        // Periksa dan minta pembatalan langsung ke Midtrans.
        try {
            $statusMidtrans = $midtrans->batalkanTransaksi(
                $pembayaranAwal->kode_transaksi
            );

            // Pastikan respons berasal dari transaksi yang benar.
            if (
                ($statusMidtrans['order_id'] ?? null)
                !== $pembayaranAwal->kode_transaksi
            ) {
                return back()->with(
                    'error',
                    'Identitas transaksi Midtrans tidak cocok.'
                );
            }

            // Cocokkan nominal transaksi.
            if (
                ! isset($statusMidtrans['gross_amount'])
                || round((float) $statusMidtrans['gross_amount'], 2)
                    !== round((float) $pembayaranAwal->jumlah_pembayaran, 2)
            ) {
                return back()->with(
                    'error',
                    'Nominal transaksi Midtrans tidak cocok.'
                );
            }

            $statusTransaksi = $statusMidtrans['transaction_status'] ?? null;

            // Hanya status cancel atau expire yang diterima.
            if (! in_array($statusTransaksi, ['cancel', 'expire'], true)) {
                Log::info('Pembatalan pesanan tidak dapat dilanjutkan.', [
                    'kode_transaksi' => $pembayaranAwal->kode_transaksi,
                    'transaction_status' => $statusTransaksi,
                ]);

                return back()->with(
                    'error',
                    'Transaksi belum berhasil dibatalkan. Status pembayaran saat ini: '
                    .($statusTransaksi ?? 'tidak diketahui')
                    .'. Silakan periksa kembali pembayaran Anda.'
                );
            }
        } catch (Throwable $e) {
            Log::warning('Core API tidak menemukan transaksi atau gagal diakses. Mencoba membatalkan sesi Snap.', [
                'id_pesanan' => $id,
                'kode_transaksi' => $pembayaranAwal->kode_transaksi,
                'error' => $e->getMessage(),
            ]);

            if (empty($pembayaranAwal->snap_token)) {
                return back()->with(
                    'error',
                    'Snap Token tidak ditemukan. Pesanan belum dibatalkan dan stok belum dikembalikan.'
                );
            }

            try {
                $hasilSnap = $midtrans->batalkanSnapSession(
                    $pembayaranAwal->snap_token
                );
                if (
                    ! $hasilSnap['berhasil']
                    || empty($hasilSnap['respons']['canceled_at'])
                ) {

                    Log::warning('Sesi Snap belum berhasil dibatalkan.', [
                        'id_pesanan' => $id,
                        'respons' => $hasilSnap,
                    ]);

                    return back()->with(
                        'error',
                        'Sesi pembayaran belum dapat dibatalkan. Pesanan dan stok tidak diubah.'
                    );
                }

                // Sesi Snap berhasil dibatalkan.
                // Lanjutkan proses database dengan status cancel.
                $statusTransaksi = 'cancel';
            } catch (Throwable $snapError) {
                Log::error('Gagal membatalkan sesi Snap.', [
                    'id_pesanan' => $id,
                    'error' => $snapError->getMessage(),
                ]);

                return back()->with(
                    'error',
                    'Pembatalan sesi pembayaran gagal. Pesanan dan stok tidak diubah.'
                );
            }
        }

        // Setelah Midtrans mengonfirmasi pembatalan,
        // lakukan perubahan database secara atomik.
        $hasil = DB::transaction(function () use (
            $id,
            $pembayaranAwal,
            $statusTransaksi
        ) {
            // Urutan penguncian harus sama dengan webhook:
            // pembayaran terlebih dahulu, kemudian pesanan.
            $pembayaran = DB::table('pembayaran')
                ->where('id_pembayaran', $pembayaranAwal->id_pembayaran)
                ->lockForUpdate()
                ->first();

            $pesanan = DB::table('pesanan')
                ->where('id_pesanan', $id)
                ->lockForUpdate()
                ->first();

            if (! $pembayaran || ! $pesanan) {
                return 'data_tidak_ditemukan';
            }

            // Periksa ulang setelah mendapatkan lock.
            if ($pesanan->status_pesanan !== 'menunggu_pembayaran') {
                return 'status_pesanan_berubah';
            }

            if ($pembayaran->status_pembayaran !== 'menunggu') {
                return 'status_pembayaran_berubah';
            }

            // Pastikan pembayaran yang diperiksa tetap sama.
            if (
                $pembayaran->kode_transaksi
                !== $pembayaranAwal->kode_transaksi
            ) {
                return 'transaksi_berubah';
            }

            // Ubah status pembayaran.
            DB::table('pembayaran')
                ->where('id_pembayaran', $pembayaran->id_pembayaran)
                ->update([
                    'status_pembayaran' => $statusTransaksi === 'expire'
                        ? 'kedaluwarsa'
                        : 'gagal',
                    'updated_at' => now(),
                ]);

            // Kembalikan stok hanya jika sebelumnya dikurangi.
            if ($pesanan->status_stok === 'dikurangi') {
                $detailProduk = DB::table('detail_pesanan')
                    ->where('id_pesanan', $pesanan->id_pesanan)
                    ->whereNotNull('id_produk')
                    ->get();

                foreach ($detailProduk as $detail) {
                    DB::table('produk')
                        ->where('id_produk', $detail->id_produk)
                        ->increment('stok', $detail->jumlah);
                }

                DB::table('pesanan')
                    ->where('id_pesanan', $pesanan->id_pesanan)
                    ->update([
                        'status_stok' => 'dikembalikan',
                        'updated_at' => now(),
                    ]);
            }

            // Batalkan pesanan.
            DB::table('pesanan')
                ->where('id_pesanan', $pesanan->id_pesanan)
                ->update([
                    'status_pesanan' => 'dibatalkan',
                    'updated_at' => now(),
                ]);

            // Catat riwayat perubahan status.
            DB::table('riwayat_status_pesanan')->insert([
                'id_pesanan' => $pesanan->id_pesanan,
                'id_pengguna' => auth()->id(),
                'status_sebelumnya' => 'menunggu_pembayaran',
                'status_baru' => 'dibatalkan',
                'keterangan' => $statusTransaksi === 'expire'
                    ? 'Pesanan dibatalkan setelah transaksi Midtrans kedaluwarsa.'
                    : 'Pesanan dibatalkan oleh pelanggan dan dikonfirmasi oleh Midtrans.',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return 'berhasil';
        });

        if ($hasil !== 'berhasil') {
            Log::warning('Pembatalan Midtrans terkonfirmasi, tetapi database berubah sebelum pembaruan lokal.', [
                'id_pesanan' => $id,
                'hasil' => $hasil,
            ]);

            return back()->with(
                'error',
                'Status pesanan berubah saat pembatalan diproses. Silakan muat ulang halaman dan periksa status pesanan.'
            );
        }

        return back()->with(
            'success',
            'Pesanan berhasil dibatalkan. Stok produk telah dikembalikan jika sebelumnya dikurangi.'
        );
    }
}
