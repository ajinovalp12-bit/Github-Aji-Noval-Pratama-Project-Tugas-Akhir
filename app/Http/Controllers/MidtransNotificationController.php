<?php

namespace App\Http\Controllers;

use App\Services\MidtransService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class MidtransNotificationController extends Controller
{
    public function handle(Request $request, MidtransService $midtrans)
    {
        $validator = \Illuminate\Support\Facades\Validator::make(
    $request->all(),
    [
        'order_id' => ['required', 'string'],
        'status_code' => ['required', 'string'],
        'gross_amount' => ['required', 'string'],
        'signature_key' => ['required', 'string'],
        'transaction_status' => ['required', 'string'],
    ]
);

if ($validator->fails()) {
    return response()->json([
        'message' => 'Data notifikasi tidak lengkap.',
        'errors' => $validator->errors(),
    ], 422);
}

$data = $validator->validated();

        $serverKey = config('midtrans.server_key');

        if (!$serverKey) {
            Log::error('Midtrans Server Key belum dikonfigurasi.');

            return response()->json([
                'message' => 'Konfigurasi pembayaran tidak tersedia.',
            ], 500);
        }

        $signature = hash(
            'sha512',
            $data['order_id']
                . $data['status_code']
                . $data['gross_amount']
                . $serverKey
        );

        $signatureValid = hash_equals(
            $signature,
            $data['signature_key']
        );

        $trustedData = [
            'gross_amount' => $data['gross_amount'],
            'transaction_status' => $data['transaction_status'],
            'fraud_status' => $request->input('fraud_status'),
            'payment_type' => $request->input('payment_type'),
            'transaction_id' => $request->input('transaction_id'),
        ];

        // Verifikasi ulang melalui API Midtrans jika signature tidak cocok.
        if (!$signatureValid) {
            try {
                $status = $midtrans->cekStatusTransaksi($data['order_id']);

                if (
                    ($status['order_id'] ?? null) !== $data['order_id']
                    || !isset(
                        $status['gross_amount'],
                        $status['transaction_status']
                    )
                ) {
                    return response()->json([
                        'message' => 'Verifikasi transaksi gagal.',
                    ], 401);
                }

                if (
                    round((float) $status['gross_amount'], 2)
                    !== round((float) $data['gross_amount'], 2)
                ) {
                    return response()->json([
                        'message' => 'Nominal transaksi tidak cocok.',
                    ], 401);
                }

                $trustedData = [
                    'gross_amount' => $status['gross_amount'],
                    'transaction_status' => $status['transaction_status'],
                    'fraud_status' => $status['fraud_status'] ?? null,
                    'payment_type' => $status['payment_type'] ?? null,
                    'transaction_id' => $status['transaction_id'] ?? null,
                ];
            } catch (Throwable $e) {
                Log::error('Gagal memverifikasi status Midtrans.', [
                    'order_id' => $data['order_id'],
                    'error' => $e->getMessage(),
                ]);

                return response()->json([
                    'message' => 'Verifikasi transaksi ke Midtrans gagal.',
                ], 502);
            }
        }

        $notificationError = null;

        DB::transaction(function () use (
            $data,
            $trustedData,
            &$notificationError
        ) {
            // Urutan penguncian: pembayaran, pesanan, kemudian keranjang.
            $pembayaran = DB::table('pembayaran')
                ->where('kode_transaksi', $data['order_id'])
                ->lockForUpdate()
                ->first();

            if (!$pembayaran) {
                $notificationError = 'Pembayaran tidak ditemukan.';
                return;
            }

            $pesanan = DB::table('pesanan')
                ->where('id_pesanan', $pembayaran->id_pesanan)
                ->lockForUpdate()
                ->first();

            if (!$pesanan) {
                $notificationError = 'Pesanan tidak ditemukan.';
                return;
            }

            if (
                round((float) $trustedData['gross_amount'], 2)
                !== round((float) $pembayaran->jumlah_pembayaran, 2)
            ) {
                $notificationError = 'Nominal pembayaran tidak cocok.';
                return;
            }

            $transactionStatus = $trustedData['transaction_status'];
            $fraudStatus = $trustedData['fraud_status'];

            // Petakan status transaksi Midtrans.
            if (
                $transactionStatus === 'settlement'
                || (
                    $transactionStatus === 'capture'
                    && $fraudStatus === 'accept'
                )
            ) {
                $statusPembayaran = 'berhasil';
            } elseif (
                $transactionStatus === 'pending'
                || (
                    $transactionStatus === 'capture'
                    && $fraudStatus === 'challenge'
                )
            ) {
                $statusPembayaran = 'menunggu';
            } elseif ($transactionStatus === 'expire') {
                $statusPembayaran = 'kedaluwarsa';
            } elseif (
                in_array(
                    $transactionStatus,
                    ['deny', 'cancel', 'failure'],
                    true
                )
                || (
                    $transactionStatus === 'capture'
                    && $fraudStatus === 'deny'
                )
            ) {
                $statusPembayaran = 'gagal';
            } else {
                Log::info('Status Midtrans belum diproses.', [
                    'order_id' => $data['order_id'],
                    'transaction_status' => $transactionStatus,
                ]);

                return;
            }

            $statusLama = $pembayaran->status_pembayaran;

            // Status final tidak boleh diturunkan oleh notifikasi lama.
            $statusFinal = [
                'berhasil',
                'gagal',
                'kedaluwarsa',
            ];

            if (
                in_array($statusLama, $statusFinal, true)
                && $statusPembayaran !== 'berhasil'
            ) {
                return;
            }

            if (
                $statusLama === 'berhasil'
                && $statusPembayaran !== 'berhasil'
            ) {
                return;
            }

            DB::table('pembayaran')
                ->where('id_pembayaran', $pembayaran->id_pembayaran)
                ->update([
                    'status_pembayaran' => $statusPembayaran,
                    'metode_pembayaran' =>
                        $trustedData['payment_type'] ?: 'Midtrans',
                    'referensi_gateway' => $trustedData['transaction_id'],
                    'waktu_pembayaran' => $statusPembayaran === 'berhasil'
                        ? ($pembayaran->waktu_pembayaran ?? now())
                        : $pembayaran->waktu_pembayaran,
                    'updated_at' => now(),
                ]);

            // PEMBAYARAN BERHASIL.
            if ($statusPembayaran === 'berhasil') {
                if ($pesanan->status_pesanan === 'menunggu_pembayaran') {
                    DB::table('pesanan')
                        ->where('id_pesanan', $pesanan->id_pesanan)
                        ->update([
                            'status_pesanan' => 'diproses',
                            'updated_at' => now(),
                        ]);

                    DB::table('riwayat_status_pesanan')->insert([
                        'id_pesanan' => $pesanan->id_pesanan,
                        'id_pengguna' => null,
                        'status_sebelumnya' => 'menunggu_pembayaran',
                        'status_baru' => 'diproses',
                        'keterangan' =>
                            'Pembayaran berhasil dikonfirmasi oleh Midtrans.',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                } elseif ($pesanan->status_pesanan === 'dibatalkan') {
                    DB::table('pesanan')
                        ->where('id_pesanan', $pesanan->id_pesanan)
                        ->update([
                            'status_pesanan' => 'perlu_penanganan',
                            'updated_at' => now(),
                        ]);

                    DB::table('riwayat_status_pesanan')->insert([
                        'id_pesanan' => $pesanan->id_pesanan,
                        'id_pengguna' => null,
                        'status_sebelumnya' => 'dibatalkan',
                        'status_baru' => 'perlu_penanganan',
                        'keterangan' =>
                            'Pembayaran berhasil setelah pesanan dibatalkan. Perlu pemeriksaan admin.',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }

                $this->lepaskanPengunciKeranjang($pembayaran, $pesanan);

                return;
            }

            // PEMBAYARAN GAGAL ATAU KEDALUWARSA.
            if (
                in_array($statusPembayaran, ['gagal', 'kedaluwarsa'], true)
                && $pesanan->status_pesanan === 'menunggu_pembayaran'
            ) {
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

                DB::table('pesanan')
                    ->where('id_pesanan', $pesanan->id_pesanan)
                    ->update([
                        'status_pesanan' => 'dibatalkan',
                        'updated_at' => now(),
                    ]);

                DB::table('riwayat_status_pesanan')->insert([
                    'id_pesanan' => $pesanan->id_pesanan,
                    'id_pengguna' => null,
                    'status_sebelumnya' => 'menunggu_pembayaran',
                    'status_baru' => 'dibatalkan',
                    'keterangan' => $statusPembayaran === 'kedaluwarsa'
                        ? 'Pembayaran kedaluwarsa. Stok dikembalikan.'
                        : 'Pembayaran gagal atau dibatalkan. Stok dikembalikan.',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            if (
                in_array($statusPembayaran, ['gagal', 'kedaluwarsa'], true)
            ) {
                $this->lepaskanPengunciKeranjang($pembayaran, $pesanan);
            }
        });

        if ($notificationError !== null) {
            return response()->json([
                'message' => $notificationError,
            ], 422);
        }

        return response()->json([
            'message' => 'Notifikasi Midtrans berhasil diproses.',
        ], 200);
    }

    /**
     * Lepaskan pengunci hanya setelah Snap Token tersimpan.
     *
     * Jika webhook datang sebelum CheckoutController menyimpan Snap Token,
     * keranjang tetap terkunci. CheckoutController yang akan menyelesaikan
     * proses tersebut setelah menerima hasil pembuatan Snap Token.
     */
    private function lepaskanPengunciKeranjang(
        object $pembayaran,
        object $pesanan
    ): void {
        if (empty($pembayaran->snap_token)) {
            return;
        }

        $keranjang = DB::table('keranjang')
            ->where('id_pengguna', $pesanan->id_pengguna)
            ->lockForUpdate()
            ->first();

        if (!$keranjang) {
            return;
        }

        DB::table('keranjang')
            ->where('id_keranjang', $keranjang->id_keranjang)
            ->update([
                'checkout_diproses' => false,
                'updated_at' => now(),
            ]);
    }
}
