<?php

namespace App\Console\Commands;

use App\Services\MidtransService;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

#[Signature('app:kedaluwarsa-pesanan')]
#[Description('Memproses pesanan yang belum dibayar setelah masa berlaku 24 jam')]
class KedaluwarsaPesanan extends Command
{
    /**
     * Pesanan mulai diperiksa setelah berusia 24 jam.
     */
    private const BATAS_JAM = 24;

    private const TOLERANSI_MENIT = 5;

    public function handle(MidtransService $midtrans): int
    {
        $batasPencarian = now()
            ->subHours(self::BATAS_JAM)
            ->subMinutes(self::TOLERANSI_MENIT);

        /** @var Collection<int, object{
         *     id_pesanan: int,
         *     id_pengguna: int,
         *     kode_pesanan: string,
         *     status_stok: string,
         *     created_at: mixed,
         *     id_pembayaran: int,
         *     kode_transaksi: string
         * }> $pesanan
         */
        $pesanan = DB::table('pesanan')
            ->join(
                'pembayaran',
                'pesanan.id_pesanan',
                '=',
                'pembayaran.id_pesanan'
            )
            ->where('pesanan.status_pesanan', 'menunggu_pembayaran')
            ->where('pembayaran.status_pembayaran', 'menunggu')
            ->whereNotNull('pembayaran.kode_transaksi')
            ->whereNotNull('pembayaran.snap_token')
            ->where('pesanan.created_at', '<=', $batasPencarian)
            ->select(
                'pesanan.id_pesanan',
                'pesanan.id_pengguna',
                'pesanan.kode_pesanan',
                'pesanan.status_stok',
                'pesanan.created_at',
                'pembayaran.id_pembayaran',
                'pembayaran.kode_transaksi'
            )
            ->get();

        if ($pesanan->isEmpty()) {
            $this->info('Tidak ada pesanan yang perlu diperiksa.');

            return self::SUCCESS;
        }

        foreach ($pesanan as $item) {
            try {
                $statusMidtrans = $midtrans->cekStatusTransaksi(
                    $item->kode_transaksi
                );

                $this->prosesStatusMidtrans($item, $statusMidtrans);
            } catch (Throwable $e) {
                report($e);

                Log::warning(
                    'Pemeriksaan status Midtrans gagal. Pesanan dilewati tanpa perubahan.',
                    [
                        'kode_pesanan' => $item->kode_pesanan,
                        'error' => $e->getMessage(),
                    ]
                );

                $this->warn(
                    "Dilewati: {$item->kode_pesanan}. Status Midtrans belum dapat dipastikan."
                );
            }
        }

        return self::SUCCESS;
    }

    /**
     * Memproses status pembayaran dengan penguncian database.
     */
    /**
     * @param object{
     *     id_pembayaran: int,
     *     id_pesanan: int,
     *     id_pengguna: int,
     *     kode_pesanan: string,
     *     kode_transaksi: string,
     *     status_stok: string
     * } $item
     * @param array{
     *     transaction_status?: string,
     *     fraud_status?: string
     * } $statusMidtrans
     */
    private function prosesStatusMidtrans(
        object $item,
        array $statusMidtrans
    ): void {
        $statusGateway = $statusMidtrans['transaction_status'] ?? null;
        $fraudStatus = $statusMidtrans['fraud_status'] ?? null;

        $statusAkhir = match ($statusGateway) {
            'settlement' => 'berhasil',
            'expire' => 'kedaluwarsa',
            'cancel', 'deny', 'failure' => 'gagal',
            'capture' => $fraudStatus === 'accept' ? 'berhasil' : null,
            default => null,
        };

        if ($statusAkhir === null) {
            $this->line(
                "Dilewati: {$item->kode_pesanan} masih {$statusGateway}."
            );

            return;
        }

        $hasil = DB::transaction(function () use ($item, $statusAkhir) {
            // Urutan penguncian: pembayaran lalu pesanan.
            $pembayaran = DB::table('pembayaran')
                ->where('id_pembayaran', $item->id_pembayaran)
                ->lockForUpdate()
                ->first();

            $pesanan = DB::table('pesanan')
                ->where('id_pesanan', $item->id_pesanan)
                ->lockForUpdate()
                ->first();

            if (
                ! $pembayaran ||
                ! $pesanan ||
                $pembayaran->status_pembayaran !== 'menunggu' ||
                $pesanan->status_pesanan !== 'menunggu_pembayaran'
            ) {
                return 'dilewati';
            }

            if ($statusAkhir === 'berhasil') {
                DB::table('pembayaran')
                    ->where('id_pembayaran', $item->id_pembayaran)
                    ->update([
                        'status_pembayaran' => 'berhasil',
                        'waktu_pembayaran' => now(),
                        'updated_at' => now(),
                    ]);

                DB::table('pesanan')
                    ->where('id_pesanan', $item->id_pesanan)
                    ->update([
                        'status_pesanan' => 'diproses',
                        'updated_at' => now(),
                    ]);

                DB::table('riwayat_status_pesanan')->insert([
                    'id_pesanan' => $item->id_pesanan,
                    'id_pengguna' => $item->id_pengguna,
                    'status_sebelumnya' => 'menunggu_pembayaran',
                    'status_baru' => 'diproses',
                    'keterangan' => 'Pembayaran berhasil terdeteksi saat pemeriksaan otomatis.',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                return 'berhasil';
            }

            DB::table('pembayaran')
                ->where('id_pembayaran', $item->id_pembayaran)
                ->update([
                    'status_pembayaran' => $statusAkhir,
                    'updated_at' => now(),
                ]);

            // Kembalikan stok hanya jika sebelumnya benar-benar dikurangi.
            if ($pesanan->status_stok === 'dikurangi') {
                $detailProduk = DB::table('detail_pesanan')
                    ->where('id_pesanan', $item->id_pesanan)
                    ->whereNotNull('id_produk')
                    ->get(['id_produk', 'jumlah']);

                foreach ($detailProduk as $detail) {
                    DB::table('produk')
                        ->where('id_produk', $detail->id_produk)
                        ->increment('stok', $detail->jumlah);
                }

                $statusStok = 'dikembalikan';
            } else {
                $statusStok = $pesanan->status_stok;
            }

            DB::table('pesanan')
                ->where('id_pesanan', $item->id_pesanan)
                ->update([
                    'status_pesanan' => 'dibatalkan',
                    'status_stok' => $statusStok,
                    'updated_at' => now(),
                ]);

            DB::table('riwayat_status_pesanan')->insert([
                'id_pesanan' => $item->id_pesanan,
                'id_pengguna' => $item->id_pengguna,
                'status_sebelumnya' => 'menunggu_pembayaran',
                'status_baru' => 'dibatalkan',
                'keterangan' => $statusAkhir === 'kedaluwarsa'
                    ? 'Pesanan otomatis dibatalkan karena masa pembayaran 24 jam telah berakhir.'
                    : 'Pesanan otomatis dibatalkan karena transaksi pembayaran gagal.',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Buka kembali keranjang setelah pesanan aman dibatalkan.
            DB::table('keranjang')
                ->where('id_pengguna', $item->id_pengguna)
                ->update([
                    'checkout_diproses' => false,
                    'updated_at' => now(),
                ]);

            return 'dibatalkan';
        });

        if ($hasil === 'berhasil') {
            $this->info(
                "Pembayaran berhasil: {$item->kode_pesanan}."
            );
        } elseif ($hasil === 'dibatalkan') {
            $this->info(
                "Pesanan dibatalkan dan stok diperiksa: {$item->kode_pesanan}."
            );
        } else {
            $this->line(
                "Dilewati karena status sudah berubah: {$item->kode_pesanan}."
            );
        }
    }
}
